// Keep the game, saves and multiplayer dormant until the player makes a
// choice. No age, date of birth or response is sent to the server.
const gate = document.getElementById('world-welcome');
const form = gate.querySelector('form');
const version = 'world.eligible.2026-12-23';
async function begin() {
  gate.close();
  gate.remove();
  try { await import('../main.js'); }
  catch (err) {
    console.error('[World] Could not load the game',err);
    document.querySelector('#boot-label').textContent = 'Could not load World. Reload to try again.';
  }
}
let accepted = false;
try { accepted = sessionStorage.getItem(version) === 'yes'; } catch {}
if (accepted) begin();
else {
  gate.showModal();
  gate.addEventListener('cancel',event=>event.preventDefault());
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const age = form.elements.band.value;
    if (age === 'child' || age === 'skip') {
      form.hidden = true;
      gate.querySelector('[role=status]').textContent = 'World cannot open for this selection. You can still read the rules and privacy notice below.';
      return;
    }
    if (form.elements.agree.hidden) {
      form.elements.band.disabled = true;
      form.elements.agree.hidden = false;
      form.elements.agree.required = true;
      form.querySelector('label[for=eligible]').hidden = false;
      form.querySelector('button').textContent = 'Continue to World';
      form.elements.agree.focus();
      return;
    }
    if (!form.elements.agree.checked) return;
    try { sessionStorage.setItem(version,'yes'); } catch {}
    begin();
  });
}
