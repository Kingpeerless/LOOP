// The guide uses only the current view. Never pass invoice data to an external URL.
function settlementGuide(host, debts) {
  const launch = document.createElement('button');
  const open = debts.filter(d => BigInt(d.amount) > 0n);
  if (!open.length) {
    const note = document.createElement('p');
    note.textContent = 'No outgoing balance. No payment needed.';
    host.append(note);
    return;
  }
  launch.textContent = 'Explore private settlement →';
  launch.className = 'guideLaunch';
  const modal = document.createElement('dialog');
  modal.className = 'guide';
  modal.setAttribute('aria-label','AnomaPay practice');
  modal.innerHTML = `
    <div class="line"><small>AnomaPay / Practice only</small><button class="dismiss" aria-label="Close guide">×</button></div>
    <h2>After clearing</h2>
    <p>Choose an unpaid test invoice. Never send money for this example.</p>
    <div class="dues"></div>
    <div class="steps"><i></i></div>
    <section aria-live="polite">
      <small class="stage"></small><h3></h3>
      <div class="choices"></div><p class="explain"></p>
    </section>
    <button class="primary next">Continue →</button>
    <div class="finish" hidden>
      <p>Practice complete. Your balance is unchanged. LOOP sends no invoice data and cannot verify payment.</p>
      <a href="https://anomapay.app/" target="_blank" rel="noopener noreferrer" class="btn primary">Explore AnomaPay ↗</a>
      <a href="https://docs.anoma.net/anoma-pay-introduction" target="_blank" rel="noopener noreferrer" class="btn">Read the guide ↗</a>
      <p class="note">External app • May use real funds. BSC testnet support is unverified.</p>
    </div>`;
  host.append(launch,modal);
  const el = s => modal.querySelector(s);
  const steps = [
    ['01 / Agree on units','Does an invoice specify a token transfer?',
     ['Yes, use the invoice number','No, agree on a token amount'],1,
     'The invoice only records an obligation. For a real payment, both parties would first agree on the network, supported token, rate and amount. LOOP makes no conversion.'],
    ['02 / Verify the recipient','Where should a shielded transfer go?',
     ['A verified AnomaPay recipient','The wallet from the circle'],0,
     'Confirm the recipient’s AnomaPay details separately. Sending to a regular EVM address can withdraw funds to a public wallet. A LOOP label does not verify the recipient.'],
    ['03 / Check visibility','What can a public observer see?',
     ['The internal transfer amount','Deposit and withdrawal addresses'],1,
     'AnomaPay hides internal transfer amounts and participants from public observers. Entry and exit addresses are visible. Proving services can see transaction metadata.']
  ];
  let index, ready;
  function show(n) {
    index = n;
    ready = false;
    const [stage,title,choices,correct,reason] = steps[n];
    el('.stage').textContent = stage;
    el('h3').textContent = title;
    el('.steps i').style.width = (n+1)*100/steps.length+'%';
    el('.explain').textContent = '';
    el('.next').hidden = el('.finish').hidden = true;
    el('.choices').replaceChildren();
    choices.forEach((label,j) => {
      const b = document.createElement('button');
      b.textContent = label;
      b.onclick = () => {
        ready = j === correct;
        for (const other of el('.choices').children)
          other.setAttribute('aria-pressed',String(b===other));
        el('.explain').textContent = (ready ? 'Correct. ' : 'Try again. ')+reason;
        el('.next').hidden = !ready || n===steps.length-1;
        el('.finish').hidden = !ready || n!==steps.length-1;
        b.scrollIntoView({block:'nearest'});
      };
      el('.choices').append(b);
    });
  }
  open.forEach(({from,to,amount,unit=legacyUnit},j) => {
    const b = document.createElement('button');
    b.textContent = from+' → '+to+'   ·   '+displayBill(amount,unit);
    b.onclick = () => {
      for (const row of el('.dues').children) row.setAttribute('aria-pressed',String(row===b));
      show(0);
    };
    el('.dues').append(b);
  });
  el('.next').onclick = () => {
    if (!ready || index>=steps.length-1) return;
    show(index+1);
    el('.choices button').focus();
  };
  launch.onclick = () => {el('.dues button').click();modal.showModal();modal.scrollTop=0};
  el('.dismiss').onclick = () => modal.close();
}
