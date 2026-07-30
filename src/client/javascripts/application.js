import * as govukFrontend from 'govuk-frontend'

govukFrontend.initAll()

// Copy-to-clipboard for client setup code blocks
document.querySelectorAll('[data-copy-button]').forEach((button) => {
  button.addEventListener('click', () => {
    const container = button.closest('[data-copy-target]')
    const targetId = container?.getAttribute('data-copy-target')
    const target = targetId ? document.getElementById(targetId) : null
    if (!target) return

    navigator.clipboard.writeText(target.textContent.trim()).then(() => {
      const original = button.textContent
      button.textContent = 'Copied!'
      setTimeout(() => { button.textContent = original }, 2000)
    }).catch(() => {
      // Clipboard not available — silently fail
    })
  })
})
