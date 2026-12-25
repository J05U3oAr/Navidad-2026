import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const browser = await chromium.launch({ channel: 'chrome' })
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  const url = new URL(process.env.PAGES_URL)
  url.searchParams.set('v', process.env.GITHUB_SHA)
  const response = await page.goto(url.href)
  assert.equal(response.status(), 200)
  await page.locator('.tree.ready canvas, .tree.illustrated img').waitFor()
  if (await page.locator('.tree.illustrated').count()) {
    await page.locator('.tree img').evaluate(image => image.decode())
  }

  const gifts = page.locator('.tree button')
  assert.equal(await gifts.count(), 3)
  for (const gift of await gifts.all()) {
    await gift.click()
    await page.locator('dialog[open] #title').waitFor()
    await page.locator('#done').click()
  }

  for (const album of ['#album-solo', '#album-juntos']) {
    const photos = page.locator(album + ' img')
    assert.equal(await photos.count(), 13)
    await photos.evaluateAll(images => Promise.all(images.map(image => {
      image.loading = 'eager'
      return image.decode()
    })))
    await page.locator(album + ' button').first().click()
    await page.locator('#photo-viewer[open] img').evaluate(image => image.decode())
    await page.locator('.photo-close').click()
  }

  await page.locator('#abrir-carta').click()
  await page.locator('#mensaje-carta p').first().waitFor()
  assert.deepEqual(errors, [])
  console.log('Se verificaron el árbol, los tres regalos, las 26 fotos y la carta.')
} finally {
  await browser.close()
}
