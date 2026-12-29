// Properties of package.json that should only change on purpose: security, and
// the Marketplace listing.
import * as assert from 'assert';
import * as fs from 'fs';
import * as path from 'path';

const root = path.join(__dirname, '..', '..', '..');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('package.json', () => {
  it('supports untrusted workspaces, with a reason, and not virtual ones', () => {
    const { untrustedWorkspaces, virtualWorkspaces } = manifest.capabilities;
    assert.strictEqual(untrustedWorkspaces.supported, true);
    assert.ok(untrustedWorkspaces.description.length > 0);
    assert.strictEqual(virtualWorkspaces.supported, false);
  });

  // Supporting untrusted workspaces relies on this: a workspace's own settings
  // must not be able to choose the image or how it runs.
  it('only accepts its settings from user (or machine) settings, never from a workspace', () => {
    const properties = manifest.contributes.configuration.properties;
    for (const [name, setting] of Object.entries<{ scope?: string }>(properties)) {
      assert.ok(['application', 'machine', 'user'].includes(setting.scope || 'window'), `${name} has scope "${setting.scope || 'window (the default)'}"`);
    }
  });

  // The Marketplace needs a PNG icon (vsce refuses SVGs) of at least 128x128.
  it('has a PNG icon of at least 128x128', () => {
    const icon = fs.readFileSync(path.join(root, manifest.icon));
    assert.ok(icon.subarray(0, 8).equals(PNG_SIGNATURE), `${manifest.icon} isn't a PNG`);
    // The IHDR chunk comes first: width and height are at bytes 16 and 20.
    const width = icon.readUInt32BE(16);
    const height = icon.readUInt32BE(20);
    assert.ok(width >= 128 && height >= 128, `${manifest.icon} is ${width}x${height}`);
  });

  it('is listed as a programming language extension, with keywords', () => {
    assert.ok(manifest.categories.includes('Programming Languages'));
    assert.ok(!manifest.categories.includes('Other'));
    assert.ok(manifest.keywords.includes('ruby'));
    assert.ok(manifest.keywords.length <= 30, 'vsce allows at most 30 keywords');
  });
});
