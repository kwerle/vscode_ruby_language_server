# vscode_ruby_language_server

Ruby outline, go to definition, hover and completion in Visual Studio Code, from [ruby_language_server](https://github.com/kwerle/ruby_language_server) running in Docker. You don't need Ruby or any gems installed: only Docker.

![The Outline view listing a Ruby class's methods and constants, next to its code](images/screenshot.png)

## Functionality

* Outline and document symbols
* Go to definition
* Hover
* Completion

## Requirements

VS Code 1.82 or later.

You must have [docker](https://hub.docker.com/search/?type=edition&offering=community) installed (and running).  I hear you asking why.  Because I don't install a development environment any more - just docker.  And it takes care of all the requirements, consistency, etc.  No platform issues.  No library issues (other than what is brought with).  For example this requires sqlite with a plugin installed.  Who does that?  Docker.

## Status

I use this every day.  If Docker isn't running yet, the extension waits for it, and it brings the server back if Docker restarts.  The status bar shows the server's state; click it (or run **Ruby Language Server: Restart**) to restart the server.  When you change one of its settings, it offers to restart the server so the change takes effect.

## Server versions

The extension runs the server image's `latest` tag, so server fixes reach you without an extension update. The server stays backward compatible with the protocol this extension uses; a breaking change would come with a new major version and advance notice.

The **Ruby Language Server** output shows which server version is running. If your local image is older than this extension needs (for example, when it couldn't be updated while offline), you'll see a warning: run `docker pull kwerle/ruby_language_server`, then **Ruby Language Server: Restart**.

## Credit

This plugin started as a copy of https://github.com/mtsmfm/vscode-ruby-lsc .  Thanks to Fumiaki MATSUSHIMA for the work.  He deserves none of the blame.

## Debugging the server

To debug the server's Ruby code with breakpoints, run "Debug server" in a
[ruby_language_server](https://github.com/kwerle/ruby_language_server) checkout (see its README),
then "Launch Client (debug server)" here. That configuration sets
`RUBY_LANGUAGE_SERVER_DEV_PORT=7658`, so the client connects to that server over TCP instead of
starting a container. It's for development only and isn't a setting.

## Releasing

Releases are published by the Release workflow ([release.yml](.github/workflows/release.yml)) when a version tag is pushed on `master`.

1. On a release branch from `develop`, bump `version` in [package.json](package.json) and rename `#### Unreleased` in [CHANGELOG.md](CHANGELOG.md) to `#### <version> <date>`.
2. Check they agree: `make run CMD="npm run release:check -- <version>"`.
3. Merge into `master` by PR, then merge `master` back into `develop`.
4. Tag the merge commit on `master` with the bare version (`0.2.0`, no `v`) and push the tag: `git tag 0.2.0 origin/master && git push origin 0.2.0`.

The workflow checks the tag against `package.json` and the CHANGELOG, checks the commit is on `master`, runs the CI build and the integration and end-to-end tests, publishes the `.vsix` CI built to the [Marketplace](https://marketplace.visualstudio.com/manage), and creates a GitHub release with the `.vsix` attached. If a check fails, nothing is published: fix it, delete the tag (`git push origin :refs/tags/<version>`), and tag again.

Publishing uses the Marketplace's [Trusted Publishing](https://code.visualstudio.com/api/working-with-extensions/publishing-extension): there's no token to store or renew. The `KurtWerle` publisher's Trusted Publishing policy allows `kwerle/vscode_ruby_language_server`, workflow `release.yml`, environment `release`; if either name changes, update the policy at https://marketplace.visualstudio.com/manage.

## License

[MIT](https://opensource.org/licenses/MIT)
