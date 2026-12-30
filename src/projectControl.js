// Dev preview only. Do not expose game state, arbitrary script execution or account forms.
const consoles = new Set(['https://console.dev.aglit.ai', 'https://dev.aglit.ai']);
if (location.origin === 'https://world.dev.aglit.ai' && window !== parent && parent === top) {
  window.addEventListener('message', event => {
    const port = event.ports[0];
    if (!port || event.source !== parent || !consoles.has(event.origin)) return;
    if (event.data?.type === 'aglit-project-probe') {
      port.postMessage('aglit-project-ready');
      port.close();
      return;
    }
    if (event.data?.type !== 'aglit-project-control') return;
    try {
      if (document.hidden) throw Error('World is hidden');
      const {operation, selector, text} = event.data;
      const visible = node => node.getClientRects().length && getComputedStyle(node).visibility === 'visible';
      const describe = node => ({
        tag: node.localName, id: node.id, label: node.getAttribute('aria-label'),
        text: node.innerText?.slice(0, 100), rect: node.getBoundingClientRect().toJSON()
      });
      let value;
      if (operation === 'snapshot') {
        value = {title: document.title, controls: Array.from(document.querySelectorAll(
          'canvas,button,[role="button"],input[type="search"]'
        )).filter(visible).slice(0, 50).map(describe)};
      } else {
        if (!['inspect','click','type'].includes(operation)) throw Error('World does not allow custom scripts');
        const nodes = document.querySelectorAll(selector);
        const node = nodes[0];
        if (nodes.length !== 1 || !visible(node) || node.closest('form,[contenteditable]') ||
            !node.matches('canvas,button,[role="button"],input[type="search"]') || node.matches(':disabled')) {
          throw Error('Select one visible World control outside a form');
        }
        if (operation === 'inspect') value = describe(node);
        if (operation === 'click') {
          node.click();
          value = 'Click dispatched';
        }
        if (operation === 'type') {
          if (!node.matches('input[type="search"]') || node.readOnly || typeof text !== 'string' || text.length > 4000)
            throw Error('Choose an editable search field');
          node.value = text;
          node.dispatchEvent(new Event('input', {bubbles: true}));
          value = 'Search changed';
        }
      }
      const result = JSON.stringify({ok:true, value});
      port.postMessage(result.length <= 32000 ? result : JSON.stringify({error:'Narrow the query'}));
    } catch (error) {
      port.postMessage(JSON.stringify({error:String(error).slice(0, 200)}));
    } finally { port.close(); }
  });
}
