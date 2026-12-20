import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, unlink, rmdir } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'
import path from 'node:path'
import ts from 'typescript'

// Exercise the real controller at fixed scroll positions without a GPU.
const root = fileURLToPath(new URL('../', import.meta.url))
const temporaryRoot = path.join(root, 'node_modules', '.tmp')
await mkdir(temporaryRoot, { recursive: true })
const temporary = await mkdtemp(path.join(temporaryRoot, 'navigation-'))
const files = []
let cleanup = () => {}
try {
  for (const [source, name] of [
    ['src/stores/useExperience.ts', 'store'],
    ['src/world/introComposition.ts', 'composition'],
    ['src/world/aboutComposition.ts', 'about'],
    ['src/world/worldState.ts', 'world'],
    ['src/core/timeline/cinematicController.ts', 'controller'],
  ]) {
    const input = (await readFile(path.join(root, source), 'utf8'))
      .replace('../../stores/useExperience', './store.mjs')
      .replace('../../world/worldState', './world.mjs')
      .replace('../../world/introComposition', './composition.mjs')
      .replace('../../world/aboutComposition', './about.mjs')
      .replace('./introComposition', './composition.mjs')
    const output = ts.transpileModule(input, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2023 } }).outputText
    const filename = path.join(temporary, `${name}.mjs`)
    await writeFile(filename, output)
    files.push(filename)
  }
  const controller = await import(pathToFileURL(path.join(temporary, 'controller.mjs')).href)
  const { useExperience: store, MODES } = await import(pathToFileURL(path.join(temporary, 'store.mjs')).href)
  const { worldState: world } = await import(pathToFileURL(path.join(temporary, 'world.mjs')).href)
  const targets = []
  cleanup = controller.connectScroll(index => targets.push(index), () => {})
  controller.jumpToPhase(2)
  controller.jumpToPhase(-1)
  controller.jumpToPhase(4)
  assert.deepEqual(targets, [2])
  cleanup()
  controller.jumpToPhase(1)
  assert.deepEqual(targets, [2])
  for (const isMobile of [false, true]) {
    store.setState({ isMobile, reducedMotion: false })
    const seek = controller.seekJourney
    assert.equal(seek(0), 0)
    const start = {...world}
    seek(.32)
    assert.notEqual(world.cubeRotY, start.cubeRotY)
    assert.equal(seek(1), 1)
    assert.equal(world.aboutFocus, 1)
    assert.equal(store.getState().mode, MODES.EXPLORE)
    seek(1.44)
    assert.equal(world.cameraX, 0)
    assert.ok(world.cameraZ > 3)
    const centered = {...world}
    seek(1.69)
    assert.ok(world.cameraZ < centered.cameraZ)
    assert.equal(store.getState().mode, MODES.TRAVERSAL)
    assert.equal(seek(2), 2)
    assert.equal(world.cameraZ, -4)
    assert.equal(seek(3), 3)
    assert.equal(world.cameraZ, -8)
    seek(1.44)
    assert.deepEqual(world, centered)
    seek(0)
    assert.deepEqual(world, start)
    store.setState({ reducedMotion: true })
    seek(1.3)
    assert.equal(world.aboutFocus, 1)
    assert.equal(store.getState().isTransitioning, false)
  }
  console.log('Verified scroll poses, reverse travel, reduced motion and navigation cleanup.')
} finally {
  cleanup()
  for (const filename of files) await unlink(filename)
  await rmdir(temporary)
}
