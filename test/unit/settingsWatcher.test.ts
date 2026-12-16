import * as assert from 'assert';

import { RESTART_BUTTON, RESTART_PROMPT, watchSettings } from '../../src/settingsWatcher';
import { resetStub, window, workspace } from '../support/vscode';

const turn = () => new Promise(resolve => setImmediate(resolve));

function setup(changed = true) {
  const state = { changed, restarts: 0 };
  const watcher = watchSettings({
    changed: () => state.changed,
    restart: () => {
      state.restarts++;
    },
  });
  const prompts = () => window.messages.filter(message => message.message === RESTART_PROMPT);
  return { state, watcher, prompts };
}

describe('watchSettings', () => {
  beforeEach(() => resetStub());

  it('offers a restart when a setting changes, and Restart restarts', async () => {
    const { state, prompts } = setup();
    window.answers.push(RESTART_BUTTON);
    workspace.changeConfiguration('ruby-language-server.logLevel');
    await turn();

    assert.strictEqual(prompts().length, 1);
    assert.strictEqual(prompts()[0].level, 'information');
    assert.deepStrictEqual(prompts()[0].items, [RESTART_BUTTON]);
    assert.strictEqual(state.restarts, 1);
  });

  it('does not restart when the prompt is dismissed', async () => {
    const { state, prompts } = setup();
    workspace.changeConfiguration('ruby-language-server.dockerImage');
    await turn();

    assert.strictEqual(prompts().length, 1);
    assert.strictEqual(state.restarts, 0);
  });

  it('ignores other settings', async () => {
    const { prompts } = setup();
    workspace.changeConfiguration('editor.fontSize');
    await turn();

    assert.strictEqual(prompts().length, 0);
  });

  it('ignores changes the running server does not care about', async () => {
    const { prompts } = setup(false);
    workspace.changeConfiguration('ruby-language-server.logLevel');
    await turn();

    assert.strictEqual(prompts().length, 0);
  });

  it('shows one prompt at a time', async () => {
    const { state, prompts } = setup();
    let answer: (choice: string | undefined) => void = () => undefined;
    window.answers.push(new Promise(resolve => {
      answer = resolve;
    }));
    workspace.changeConfiguration('ruby-language-server.logLevel');
    workspace.changeConfiguration('ruby-language-server.logLevel');
    workspace.changeConfiguration('ruby-language-server.dockerImage');
    await turn();
    assert.strictEqual(prompts().length, 1);

    answer(RESTART_BUTTON);
    await turn();
    assert.strictEqual(state.restarts, 1);

    // Closed: the next change prompts again.
    workspace.changeConfiguration('ruby-language-server.logLevel');
    await turn();
    assert.strictEqual(prompts().length, 2);
  });

  it('stops listening when disposed', async () => {
    const { watcher, prompts } = setup();
    watcher.dispose();
    workspace.changeConfiguration('ruby-language-server.logLevel');
    await turn();

    assert.strictEqual(prompts().length, 0);
  });
});
