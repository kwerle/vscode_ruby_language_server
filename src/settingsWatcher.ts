import * as vscode from 'vscode';

export const SETTINGS_SECTION = 'ruby-language-server';
export const RESTART_PROMPT = 'Settings changed. Restart the Ruby Language Server?';
export const RESTART_BUTTON = 'Restart';

export interface SettingsWatcherOptions {
  // Whether the settings differ from the ones the server is running with.
  changed: () => boolean;
  restart: () => unknown;
}

// Offer a restart when the extension's settings change in a way that matters
// to the running server.  One prompt at a time: changes made while it's open
// don't stack more prompts, and Restart reads the settings when it runs.
export function watchSettings({ changed, restart }: SettingsWatcherOptions): vscode.Disposable {
  let prompting = false;
  return vscode.workspace.onDidChangeConfiguration(async event => {
    if (prompting || !event.affectsConfiguration(SETTINGS_SECTION) || !changed()) {
      return;
    }
    prompting = true;
    try {
      const choice = await vscode.window.showInformationMessage(RESTART_PROMPT, RESTART_BUTTON);
      if (choice === RESTART_BUTTON) {
        await restart();
      }
    } finally {
      prompting = false;
    }
  });
}
