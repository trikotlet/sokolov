import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const git = (...args) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
const scanner = process.env.GITLEAKS_BIN || "gitleaks";
const privatePath =
  /(?:^|\/)(?:\.agents|\.codex|\.playwright-mcp|audit|AGENTS\.md|QWEN\.md|skills-lock\.json|\.npmrc|\.env(?!\.example$)(?:\..*)?|[^/]+\.(?:pem|pfx|p12|key))(?:\/|$)/i;
const noReply = /^(?:[a-z0-9+_.-]+@users\.noreply\.github\.com|noreply@github\.com)$/i;

function checkFiles(paths) {
  if (paths.split("\0").some((file) => privatePath.test(file))) {
    throw new Error("Private or local-only file detected. Check the Git file list.");
  }
}

function checkIdentity(name, email) {
  if (name.includes("@") || !noReply.test(email)) {
    throw new Error("Use a public display name and GitHub noreply address for author and committer.");
  }
}

// Only the existing public portfolio contact is allowed in the initial snapshot.
const contactHash = "b437da394ca1788d2a3f1d145ce0b497252a90746738ea1eb5e4d5fb40e855cb";

function checkText(text, initial = false) {
  const emails = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/gi) ?? [];
  if (
    emails.some(
      (email) =>
        !(initial && createHash("sha256").update(email).digest("hex") === contactHash) &&
        !noReply.test(email) &&
        !/@example\.(com|org|net)$/i.test(email),
    ) ||
    /(?:[a-z]:[\\/]+Users[\\/]|\/Users\/|\/home\/)[\w.-]+/i.test(text) ||
    /(?:^|[^\d])\+7[ (.-]*\d{3}[ )-]*\d{3}[ -]?\d{2}[ -]?\d{2}(?!\d)/m.test(text)
  ) {
    throw new Error("Possible private contact or home directory in new text. Review before publishing.");
  }
}

function checkPatch(sha) {
  const initial = sha && !git("show", "-s", "--format=%P", sha).trim();
  const args = ["--no-ext-diff", "--no-textconv", "--unified=0"];
  const patch = initial
    ? git("diff-tree", "--root", "--no-commit-id", "-p", ...args, sha)
    : git("diff", ...args, ...(sha ? [sha + "^", sha] : ["--cached"]));
  checkText(
    patch
      .split("\n")
      .filter((line) => line.startsWith("+") && !line.startsWith("+++ "))
      .join("\n"),
    initial,
  );
}

function scan(args, input) {
  // Do not echo the input, secret values or surrounding source lines.
  execFileSync(scanner, [...args, "--redact=100", "--no-banner"], {
    stdio: ["pipe", "ignore", "inherit"],
    input,
  });
}

function checkRange(base, tip) {
  if (![tip, ...(base ? [base] : [])].every((sha) => /^[0-9a-f]{40}$/i.test(sha))) throw new Error("Invalid revision");
  if (/^0+$/.test(tip)) return;
  const range = !base ? [tip] : /^0+$/.test(base) ? [tip, "--not", "--remotes=origin"] : [base + ".." + tip];
  const commits = git("rev-list", ...range)
    .trim()
    .split("\n")
    .filter(Boolean);
  checkFiles(git("ls-tree", "-r", "--name-only", "-z", tip));
  for (const sha of commits) {
    const [author, authorEmail, committer, committerEmail, message] = git(
      "show",
      "-s",
      "--format=%an%x00%ae%x00%cn%x00%ce%x00%B",
      sha,
    ).split("\0");
    checkIdentity(author, authorEmail);
    checkIdentity(committer, committerEmail);
    checkFiles(
      git("diff-tree", "--root", "--no-commit-id", "-r", "-m", "--diff-filter=ACMRT", "--name-only", "-z", sha),
    );
    checkText(message);
    checkPatch(sha);
    scan(["stdin"], message);
  }
  if (commits.length) scan(["git", "--log-opts=-m " + range.join(" "), "."]);
}

function run() {
  const [mode, arg] = process.argv.slice(2);
  if (mode === "staged") {
    for (const role of ["GIT_AUTHOR_IDENT", "GIT_COMMITTER_IDENT"]) {
      const match = git("var", role).match(/^(.+) <([^>]+)> /);
      if (!match) throw new Error("Missing Git identity");
      checkIdentity(match[1], match[2]);
    }
    checkFiles(git("ls-files", "-z"));
    checkPatch();
    scan(["git", "--pre-commit", "--staged", "."]);
  } else if (mode === "message") {
    const message = readFileSync(arg, "utf8");
    checkText(message);
    scan(["stdin"], message);
  } else if (mode === "push") {
    for (const line of readFileSync(0, "utf8").trim().split("\n").filter(Boolean)) {
      const [, tip, , base] = line.split(" ");
      checkRange(base, tip);
    }
  } else if (mode === "ci") {
    const tip = git("rev-parse", "HEAD").trim();
    const before = process.env.BASE_SHA;
    // The previous tip may no longer be present after replacing the history.
    const parent = git("show", "-s", "--format=%P", tip).trim().split(" ")[0];
    const base = !parent || !before || /^0+$/.test(before) ? parent : before;
    checkRange(base, tip);
    scan(["git", "--log-opts=--all --full-history -m", "."]);
  } else throw new Error("Expected staged, message, push or ci.");
}

try {
  run();
} catch (error) {
  console.error(
    error.status !== undefined || error.code
      ? "Publication check failed. Verify Git, Gitleaks and the proposed changes."
      : error.message,
  );
  process.exitCode = 1;
}
