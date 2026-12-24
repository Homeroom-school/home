const panel = document.querySelector('dialog')
const reader = document.getElementById('reader')
document.addEventListener('click', (event) => {
  const trigger = event.target.closest('[data-view]')
  if (trigger) {
    reader.replaceChildren(document.getElementById(trigger.dataset.view).content.cloneNode(true))
    const title = reader.querySelector('h2')
    title.id = 'heading'
    title.tabIndex = -1
    if (!panel.open) panel.showModal()
    panel.scrollTop = 0
    title.focus({ preventScroll: true })
  } else if (event.target === panel || event.target.closest('.close')) {
    panel.close()
  }
})
