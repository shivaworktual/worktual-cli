<p align="center"><strong>Worktual CLI</strong> is a coding agent that runs locally on your computer.
<p align="center">
  <img src="https://github.com/openai/codex/blob/main/.github/codex-cli-splash.png" alt="Worktual CLI splash" width="80%" />
</p>
</br>
If you want Codex in your code editor (VS Code, Cursor, Windsurf), <a href="https://developers.openai.com/codex/ide">install in your IDE.</a>
</br>If you want the desktop app experience, run <code>codex app</code> or visit <a href="https://chatgpt.com/codex?app-landing-page=true">the Codex App page</a>.
</br>If you are looking for the <em>cloud-based agent</em> from OpenAI, <strong>Codex Web</strong>, go to <a href="https://chatgpt.com/codex">chatgpt.com/codex</a>.</p>

---

## Quickstart

### Installing and running Worktual CLI

From this checkout, build and run the Rust CLI:

```shell
cd codex-rs
cargo run --bin worktual-cli -- "explain this codebase to me"
```

From the repository root, you can also use the helper target:

```shell
just c
```

After publishing the forked npm package, Worktual CLI can be installed with:

```shell
npm install -g worktual-cli
```

Then simply run `worktual-cli` to get started.

### Using Codex with your ChatGPT plan

Run `worktual-cli` and select **Sign in with ChatGPT**. We recommend signing into your ChatGPT account to use Worktual CLI as part of your Plus, Pro, Business, Edu, or Enterprise plan. [Learn more about what's included in your ChatGPT plan](https://help.openai.com/en/articles/11369540-codex-in-chatgpt).

You can also use Worktual CLI with an API key, but this requires [additional setup](https://developers.openai.com/codex/auth#sign-in-with-an-api-key).

## Docs

- [**Codex Documentation**](https://developers.openai.com/codex)
- [**Contributing**](./docs/contributing.md)
- [**Installing & building**](./docs/install.md)
- [**Open source fund**](./docs/open-source-fund.md)

This repository is licensed under the [Apache-2.0 License](LICENSE).
