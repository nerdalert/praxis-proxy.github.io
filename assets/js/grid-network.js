/* Local-only illustrations for the Grid overview. Controls do not send requests. */
(() => {
  'use strict';

  const root = document.querySelector('[data-grid-walkthrough]');
  if (!root) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const announce = (element, message) => {
    if (!element) return;
    if (!Array.isArray(message)) {
      element.textContent = message;
      return;
    }
    const list = document.createElement('ul');
    list.className = 'gn-walkthrough__status-list';
    for (const item of message) {
      const entry = document.createElement('li');
      entry.textContent = item;
      list.append(entry);
    }
    element.replaceChildren(list);
  };

  // Each Gateway accepts local routing state independently of the others.
  const mainPanel = root.querySelector('#gn-panel-site');
  const mainMap = mainPanel.querySelector('[data-main-map]');
  const mainControls = mainPanel.querySelector('[data-main-controls]');
  const mainSteps = [...mainPanel.querySelectorAll('[data-main-step-item]')];
  const mainStatus = mainPanel.querySelector('[data-main-status]');
  const previous = mainPanel.querySelector('[data-main-previous]');
  const next = mainPanel.querySelector('[data-main-next]');
  const play = mainPanel.querySelector('[data-main-play]');
  const count = mainPanel.querySelector('[data-main-count]');
  let mainStep = 0;
  let timer = 0;

  const story = [
    {
      label: 'Declare Atlas capacity',
      description: 'Atlas becomes available in the Central cluster. Gateway A and Gateway D still use v1 and independently route new requests to Nova.',
      versions: { a: 'v1', b: 'v1', c: 'v1', d: 'v1' }, published: 'v1',
      atlas: 'Available · awaiting state', nova: 'Eligible',
      flows: ['client-a', 'client-d', 'route-nova-a', 'return-nova-a', 'route-nova-d', 'return-nova-d'],
    },
    {
      label: 'Operators exchange trusted state',
      description: 'The West, Central, and East Grid Operators exchange trusted state about Atlas. Gateways remain on v1 until they accept a local update.',
      versions: { a: 'v1', b: 'v1', c: 'v1', d: 'v1' }, published: 'v1',
      atlas: 'Provider state exchanged', nova: 'Eligible',
      flows: ['control'],
    },
    {
      label: 'Publish local configuration',
      description: 'Grid Operators publish routing state v2 to local Gateways. Each Gateway continues using v1 until it accepts the update.',
      versions: { a: 'v1', b: 'v1', c: 'v1', d: 'v1' }, published: 'v2',
      atlas: 'Routing update prepared', nova: 'Eligible',
      flows: ['control', 'config'],
    },
    {
      label: 'Gateway A and B accept v2',
      description: 'Gateway A and Gateway B have accepted v2 and can select Atlas. Gateway C and Gateway D still use v1 and independently select Nova.',
      versions: { a: 'v2', b: 'v2', c: 'v1', d: 'v1' }, published: 'v2',
      atlas: 'Eligible · state v2', nova: 'Eligible',
      flows: ['control', 'config'],
    },
    {
      label: 'Requests through A and D',
      description: 'Client A reaches Atlas through Gateway A on v2. Client D reaches Nova through Gateway D on v1. Each response returns through its entry Gateway.',
      versions: { a: 'v2', b: 'v2', c: 'v1', d: 'v1' }, published: 'v2',
      atlas: 'Selected by Gateway A · eligible', nova: 'Selected by Gateway D · eligible',
      flows: ['control', 'config', 'client-a', 'client-d', 'route-atlas-a', 'return-atlas-a', 'route-nova-d', 'return-nova-d'],
    },
    {
      label: 'Withdraw Atlas; keep its stream',
      description: 'Atlas is withdrawn from new routing state. Gateway A still has v2, Gateway D still has v1, and the existing A-to-Atlas stream keeps its original path.',
      versions: { a: 'v2', b: 'v2', c: 'v1', d: 'v1' }, published: 'v2',
      atlas: 'Withdrawn · existing stream remains', nova: 'Eligible',
      flows: ['control', 'config', 'client-a', 'route-atlas-a', 'return-atlas-a', 'existing'],
    },
    {
      label: 'Publish v3 without Atlas',
      description: 'Grid Operators publish v3 without Atlas. Gateways keep their previous accepted state until each receives v3; the existing Atlas stream remains on its original path.',
      versions: { a: 'v2', b: 'v2', c: 'v1', d: 'v1' }, published: 'v3',
      atlas: 'Withdrawn · existing stream remains', nova: 'Eligible',
      flows: ['control', 'config', 'client-a', 'route-atlas-a', 'return-atlas-a', 'existing'],
    },
    {
      label: 'Gateway C accepts v3',
      description: 'Gateway C has accepted v3 and sends Client C’s new request to Nova. Gateway A still has the previous routes; its existing Atlas stream stays on the same path.',
      versions: { a: 'v2', b: 'v2', c: 'v3', d: 'v1' }, published: 'v3',
      atlas: 'Withdrawn · existing stream remains', nova: 'Selected by Gateway C · eligible',
      flows: ['control', 'config', 'client-a', 'client-c', 'route-atlas-a', 'return-atlas-a', 'route-nova-c', 'return-nova-c', 'existing'],
    },
    {
      label: 'Gateway A accepts v3; new route to Nova',
      description: 'Gateway A has accepted v3; Client A’s next request selects Nova. Gateway D still uses v1 and independently selects Nova. The existing Atlas stream remains on its original path.',
      versions: { a: 'v3', b: 'v2', c: 'v3', d: 'v1' }, published: 'v3',
      atlas: 'Withdrawn · existing stream remains', nova: 'Selected by Gateway A · eligible',
      flows: ['control', 'config', 'client-a', 'route-atlas-a', 'return-atlas-a', 'route-nova-a', 'return-nova-a', 'existing'],
    },
    {
      label: 'Gateway D accepts v3',
      description: 'Gateway D accepts v3 after Gateway A. Client D’s next request selects Nova from Gateway D’s updated local state; Gateway B still has v2.',
      versions: { a: 'v3', b: 'v2', c: 'v3', d: 'v3' }, published: 'v3',
      atlas: 'Withdrawn · existing stream remains', nova: 'Selected by Gateway D · eligible',
      flows: ['control', 'config', 'client-d', 'route-atlas-a', 'return-atlas-a', 'route-nova-d', 'return-nova-d', 'existing'],
    },
    {
      label: 'Gateway B accepts v3',
      description: 'Gateway B accepts v3 last. All four Gateways now have v3, accepted at different times. New requests through A, C, and D use Nova.',
      versions: { a: 'v3', b: 'v3', c: 'v3', d: 'v3' }, published: 'v3',
      atlas: 'Withdrawn · existing stream remains', nova: 'Eligible · state v3',
      flows: ['control', 'config', 'client-a', 'client-c', 'client-d', 'route-atlas-a', 'return-atlas-a', 'route-nova-a', 'return-nova-a', 'route-nova-c', 'return-nova-c', 'route-nova-d', 'return-nova-d', 'existing'],
    },
    {
      label: 'Withdraw Nova; Gateway A accepts v4',
      description: 'Nova is withdrawn and Gateway A accepts v4 first. It has no eligible destination and rejects Client A’s new request locally; other Gateways still hold v3.',
      versions: { a: 'v4', b: 'v3', c: 'v3', d: 'v3' }, published: 'v4',
      atlas: 'Withdrawn', nova: 'Withdrawn',
      flows: ['control', 'config', 'client-a', 'reject-a'],
    },
    {
      label: 'Other Gateways accept v4',
      description: [
        'Gateways B, C, and D later accept v4.',
        'No eligible destination remains. New requests through Gateway A or Gateway D are rejected locally; unavailable or forbidden destinations are not used as fallback.',
      ],
      versions: { a: 'v4', b: 'v4', c: 'v4', d: 'v4' }, published: 'v4',
      atlas: 'Unavailable · no eligible route', nova: 'Unavailable · no eligible route',
      flows: ['control', 'config', 'client-a', 'client-d', 'reject-a', 'reject-d'],
    },
  ];

  const pauseWalkthrough = () => {
    if (timer) window.clearInterval(timer);
    timer = 0;
    if (play) {
      play.textContent = 'Play walkthrough';
      play.setAttribute('aria-pressed', 'false');
    }
  };

  const setMainStep = index => {
    mainStep = Math.max(0, Math.min(story.length - 1, index));
    const current = story[mainStep];
    mainMap.setAttribute('data-step', String(mainStep));
    mainMap.querySelectorAll('[data-main-flow]').forEach(path => {
      path.classList.toggle('is-visible', current.flows.includes(path.getAttribute('data-main-flow')));
    });
    const newRequestVisible = current.flows.some(name => name.startsWith('route-nova-') || name.startsWith('reject-'));
    const responseVisible = current.flows.some(name => name.startsWith('return-'));
    const existingVisible = current.flows.includes('existing');
    mainMap.querySelectorAll('[data-main-flow-label]').forEach(label => {
      const kind = label.getAttribute('data-main-flow-label');
      label.classList.toggle('is-visible',
        (kind === 'new-request' && newRequestVisible) ||
        (kind === 'response' && responseVisible) ||
        (kind === 'existing' && existingVisible));
    });
    mainMap.querySelectorAll('[data-gateway-version]').forEach(label => {
      const gateway = label.getAttribute('data-gateway-version');
      const version = current.versions[gateway];
      label.textContent = 'routing state ' + version;
      const group = label.closest('.gn-gateway');
      group.classList.toggle('is-updated', version !== 'v1');
      group.classList.toggle('is-stale', version !== current.published);
    });
    const atlas = mainMap.querySelector('[data-endpoint="atlas"]');
    atlas.classList.toggle('is-withdrawn', mainStep >= 5);
    mainMap.querySelector('[data-endpoint-status="atlas"]').textContent = current.atlas;
    const nova = mainMap.querySelector('[data-endpoint="nova"]');
    nova.classList.toggle('is-withdrawn', mainStep >= 11);
    mainMap.querySelector('[data-endpoint-status="nova"]').textContent = current.nova;
    mainMap.querySelectorAll('[data-main-reject]').forEach(reject => {
      const gateway = reject.getAttribute('data-main-reject');
      reject.classList.toggle('is-visible', current.flows.includes('reject-' + gateway));
    });
    mainSteps.forEach((item, step) => {
      if (step === mainStep) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    previous.disabled = mainStep === 0;
    next.disabled = mainStep === story.length - 1;
    count.textContent = 'Step ' + (mainStep + 1) + ' of ' + story.length;
    announce(mainStatus, current.description);
  };

  previous.addEventListener('click', () => { pauseWalkthrough(); setMainStep(mainStep - 1); });
  next.addEventListener('click', () => { pauseWalkthrough(); setMainStep(mainStep + 1); });
  mainPanel.querySelector('[data-main-reset]').addEventListener('click', () => {
    pauseWalkthrough();
    setMainStep(0);
  });
  play.addEventListener('click', () => {
    if (reduced.matches) return;
    if (timer) {
      pauseWalkthrough();
      return;
    }
    if (mainStep === story.length - 1) setMainStep(0);
    play.textContent = 'Pause walkthrough';
    play.setAttribute('aria-pressed', 'true');
    timer = window.setInterval(() => {
      if (root.classList.contains('is-offscreen') || document.hidden) return;
      if (mainStep >= story.length - 1) {
        pauseWalkthrough();
        return;
      }
      setMainStep(mainStep + 1);
    }, 2600);
  });
  const setPlayAvailability = () => {
    play.disabled = reduced.matches;
    play.title = reduced.matches ? 'Automatic progression is disabled by your reduced-motion preference; use Next step.' : '';
    if (reduced.matches) pauseWalkthrough();
  };
  setPlayAvailability();
  if (typeof reduced.addEventListener === 'function') reduced.addEventListener('change', setPlayAvailability);
  mainControls.hidden = false;
  setMainStep(0);

  // Regional preference and hard exclusion are distinct policy outcomes.
  const regionMap = root.querySelector('[data-region-map]');
  const regionControls = root.querySelector('[data-region-controls]');
  const regionStatus = root.querySelector('#gn-panel-region .gn-announcer');
  const regionChoices = [...regionControls.querySelectorAll('[data-region-choice]')];
  const regionScenarios = {
    preferred: {
      entry: 'east', destination: 'east', dns: 'east',
      paths: ['dns-query', 'dns-east', 'request-east', 'route-east'],
      gateways: { east: 'Entry selected', central: 'Available', west: 'Available' },
      inference: { east: 'Selected', central: 'Eligible', west: 'Eligible' },
      announcement: 'Global DNS selects the US-East gateway. The request enters there, and Grid selects US-East inference.',
    },
    fallback: {
      entry: 'east', destination: 'central', dns: 'east',
      paths: ['dns-query', 'dns-east', 'request-east', 'route-fallback'],
      gateways: { east: 'Entry selected', central: 'Available', west: 'Available' },
      inference: { east: 'Unavailable', central: 'Selected', west: 'Eligible' },
      announcement: 'US-East inference is unavailable. The request enters Gateway US-East, and Grid routes it to US-Central because policy permits that fallback.',
    },
    gateway: {
      entry: 'central', destination: 'central', dns: 'central', unavailableGateway: 'east',
      paths: ['dns-query', 'dns-central', 'request-central', 'route-central'],
      gateways: { east: 'Unavailable', central: 'Entry selected', west: 'Available' },
      inference: { east: 'Eligible', central: 'Selected', west: 'Eligible' },
      announcement: 'The US-East gateway is unavailable. Global DNS directs the client to Gateway US-Central, which sends inference there.',
    },
    forbidden: {
      entry: 'east', destination: null, dns: 'east', unavailableInference: ['east', 'central'], prohibitedInference: 'west',
      paths: ['dns-query', 'dns-east', 'request-east'], rejectAt: 'east',
      gateways: { east: 'Entry selected', central: 'Available', west: 'Available' },
      inference: { east: 'Unavailable', central: 'Unavailable', west: 'Blocked by policy' },
      announcement: 'The request reaches Gateway US-East. US-East and US-Central inference are unavailable; US-West is blocked by policy, so the gateway rejects the request.',
    },
  };
  const setRegion = state => {
    const scenario = regionScenarios[state];
    if (!scenario) return;
    regionMap.setAttribute('data-region-state', state);
    regionChoices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.regionChoice === state)));
    regionMap.querySelectorAll('[data-region-path]').forEach(path => {
      path.classList.toggle('is-visible', scenario.paths.includes(path.getAttribute('data-region-path')));
    });
    regionMap.querySelectorAll('[data-region-reject-mark]').forEach(mark => {
      mark.classList.toggle('is-visible', mark.getAttribute('data-region-reject-mark') === scenario.rejectAt);
    });
    regionMap.querySelectorAll('[data-region-gateway]').forEach(gateway => {
      const name = gateway.getAttribute('data-region-gateway');
      gateway.classList.toggle('is-entry', name === scenario.entry);
      gateway.classList.toggle('is-unavailable', name === scenario.unavailableGateway);
      const status = gateway.querySelector('[data-region-gateway-state]');
      if (status) status.textContent = scenario.gateways[name];
    });
    regionMap.querySelectorAll('[data-region-inference]').forEach(endpoint => {
      const name = endpoint.getAttribute('data-region-inference');
      const unavailable = (scenario.unavailableInference || []).includes(name);
      const prohibited = name === scenario.prohibitedInference;
      endpoint.classList.toggle('is-selected', name === scenario.destination);
      endpoint.classList.toggle('is-unavailable', unavailable);
      endpoint.classList.toggle('is-prohibited', prohibited);
      const status = endpoint.querySelector('[data-region-inference-state]');
      if (status) status.textContent = scenario.inference[name];
    });
    regionMap.querySelectorAll('[data-region-site-card]').forEach(site => {
      const name = site.getAttribute('data-region-site-card');
      site.classList.toggle('has-entry', name === scenario.entry);
      site.classList.toggle('has-destination', name === scenario.destination);
      site.classList.toggle('is-policy-blocked', name === scenario.prohibitedInference);
    });
    const regionLabels = { east: 'US-East', central: 'US-Central', west: 'US-West' };
    regionMap.querySelector('[data-region-dns-target]').textContent = 'Gateway · ' + regionLabels[scenario.dns];
    regionMap.querySelector('[data-region-request-entry]').textContent = 'Gateway · ' + regionLabels[scenario.entry];
    regionMap.querySelector('[data-region-mobile-route]').textContent = scenario.destination ?
      'Gateway · ' + regionLabels[scenario.entry] + ' → ' + regionLabels[scenario.destination] + ' inference' :
      'Rejected at Gateway · ' + regionLabels[scenario.entry];
    announce(regionStatus, scenario.announcement);
  };
  regionChoices.forEach(button => button.addEventListener('click', () => setRegion(button.dataset.regionChoice)));
  regionControls.hidden = false;
  setRegion('preferred');

  // Optional signal input changes sharing while destinations remain eligible.
  const signalMap = root.querySelector('[data-signal-map]');
  const signalControls = root.querySelector('[data-signal-controls]');
  const signalStatus = root.querySelector('[data-signal-status]');
  const signalChoices = [...signalControls.querySelectorAll('[data-signal-choice]')];
  const signalMessages = {
    balanced: {
      west: 'Eligible',
      east: 'Eligible',
      announcement: 'Both sites remain eligible. Similar signals leave new requests at the illustrative baseline share under configured policy.',
    },
    pressure: {
      west: 'Rising pressure · eligible',
      east: 'More room · eligible',
      announcement: 'Both sites remain eligible. Rising queue depth or KV-cache pressure at West shifts more new requests to East, which has more room; existing streams stay on their selected paths.',
    },
    unavailable: {
      west: 'Unavailable · excluded',
      east: 'Selected · eligible',
      announcement: 'Site West is unavailable and drops out of eligible destinations. New requests use permitted Site East; this is not a pressure shift.',
    },
  };
  const setSignal = state => {
    const previous = signalMap.getAttribute('data-signal-state');
    const current = signalMessages[state];
    signalMap.setAttribute('data-signal-state', state);
    signalChoices.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.signalChoice === state)));
    signalMap.querySelectorAll('[data-signal-site]').forEach(site => {
      const name = site.getAttribute('data-signal-site');
      site.classList.toggle('is-unavailable', state === 'unavailable' && name === 'west');
      site.classList.toggle('is-active', state === 'unavailable' && name === 'east');
      site.querySelector('[data-signal-site-status]').textContent = current[name];
    });
    const announcement = state === 'balanced' && previous === 'pressure' ?
      'Pressure has eased. Both sites remain eligible; more new requests return to West at the illustrative baseline share. Existing streams stay on their selected paths.' :
      state === 'balanced' && previous === 'unavailable' ?
        'Site West is available again. Both sites are eligible and new requests return to the illustrative baseline share; existing streams stay on their selected paths.' :
        current.announcement;
    announce(signalStatus, announcement);
  };
  signalChoices.forEach(button => button.addEventListener('click', () => setSignal(button.dataset.signalChoice)));
  signalControls.hidden = false;
  setSignal('balanced');

  // Priority decides the active group; configured weights apply only within it.
  const burstMap = root.querySelector('[data-burst-map]');
  const burstControls = root.querySelector('[data-burst-controls]');
  const burstStatus = root.querySelector('#gn-panel-burst .gn-announcer');
  const capacities = [...burstControls.querySelectorAll('[data-capacity]')];
  const setBurst = () => {
    const available = Object.fromEntries(capacities.map(input => [input.dataset.capacity, input.checked]));
    const active = ['local', 'remote', 'external'].find(name => available[name]) || 'none';
    burstMap.setAttribute('data-burst-state', active);
    burstMap.querySelectorAll('[data-burst-route], [data-burst-return]').forEach(path => {
      path.classList.toggle('is-active',
        path.getAttribute('data-burst-route') === active || path.getAttribute('data-burst-return') === active);
    });
    root.querySelectorAll('#gn-panel-burst [data-burst-tier]').forEach(tier => {
      const name = tier.getAttribute('data-burst-tier');
      tier.classList.toggle('is-selected', name === active);
      tier.classList.toggle('is-unavailable', !available[name]);
      const status = tier.querySelector('[data-burst-status]');
      status.textContent = !available[name] ? 'Unavailable' :
        name === 'external' ? (name === active ? 'Experimental · selected' : 'Experimental · waiting') :
          (name === active ? 'Available · selected' : 'Available · waiting');
    });
    const messages = {
      local: 'Preferred local capacity is eligible, so new requests use it first. Permitted remote and external tiers wait.',
      remote: 'Preferred local capacity is unavailable. Permitted remote capacity is the next eligible group; external capacity still waits.',
      external: 'Local and permitted remote capacity are unavailable. The approved external tier is selected in this Experimental overflow example.',
      none: 'No destination tier is available. The new request has no eligible route.',
    };
    announce(burstStatus, messages[active]);
  };
  capacities.forEach(input => input.addEventListener('change', setBurst));
  burstControls.hidden = false;
  setBurst();

  // Site trust, destination policy, transport verification, and provider secrets stay separate.
  const securityMap = root.querySelector('[data-security-map]');
  const securityControls = root.querySelector('[data-security-controls]');
  const securityStatus = root.querySelector('[data-security-status]');
  const securityMobileFlow = root.querySelector('[data-security-mobile-flow]');
  const trustInputs = [...securityControls.querySelectorAll('[name="gn-trust"]')];
  const accessInputs = [...securityControls.querySelectorAll('[name="gn-access"]')];
  const externalInput = securityControls.querySelector('[data-security-external]');
  const setSecurity = () => {
    const trust = trustInputs.find(input => input.checked).value;
    const access = accessInputs.find(input => input.checked).value;
    const external = externalInput.checked;
    securityMap.dataset.trust = trust;
    securityMap.dataset.access = access;
    securityMap.dataset.external = external ? 'on' : 'off';
    securityMap.querySelector('[data-security-copy="trust"]').textContent = trust === 'trusted' ? 'Trusted site' : 'Rejected · untrusted';
    securityMap.querySelector('[data-security-copy="access"]').textContent = access === 'permitted' ? 'Destination permitted' : 'Destination blocked';
    securityMobileFlow.hidden = !(external && trust === 'trusted' && access === 'permitted');
    if (trust === 'untrusted') {
      announce(securityStatus, 'Configured peer trust rejects this site identity and its published state before destination routing.');
    } else if (access === 'blocked') {
      announce(securityStatus, 'The site is trusted, but this destination is outside configured access policy and stays excluded.');
    } else if (external) {
      announce(securityStatus, 'Gateway A reads a provider credential from its local secret source—not a client credential—and adds it only to the approved request for the selected provider.');
    } else {
      announce(securityStatus, 'Configured trust accepts the participating site. A permitted destination can be used; secured transport verifies its intended peer when enabled.');
    }
  };
  [...trustInputs, ...accessInputs, externalInput].forEach(input => input.addEventListener('change', setSecurity));
  securityControls.hidden = false;
  setSecurity();

  // Sample token spending is local presentation state; no endpoint is contacted.
  const quotaMap = root.querySelector('[data-quota-map]');
  const quotaControls = root.querySelector('[data-quota-controls]');
  const quotaStatus = root.querySelector('[data-quota-status]');
  const totalTokens = 300;
  const balances = { alice: totalTokens, bob: totalTokens };
  const quotaUser = quotaControls.querySelector('[data-quota-user]');
  const userNames = { alice: 'Alice', bob: 'Bob' };
  let lastQuotaResult = null;
  const quotaFlows = [...quotaMap.querySelectorAll('[data-quota-flow]')];
  const quotaRejects = [...quotaMap.querySelectorAll('[data-quota-reject]')];
  const quotaResults = [...quotaMap.querySelectorAll('[data-quota-result]')];
  const compactQuotaBalance = root.querySelector('[data-quota-compact-remaining]');
  const compactQuotaResult = root.querySelector('[data-quota-compact-result]');
  const formatTokens = value => value + (value === 1 ? ' token' : ' tokens');

  const renderQuota = () => {
    const state = lastQuotaResult ? lastQuotaResult.kind : 'idle';
    quotaMap.dataset.quotaState = state;
    quotaMap.dataset.quotaExhausted = String(state === 'rejected');
    const user = quotaUser.value;
    const remainingTokens = balances[user];
    const balance = formatTokens(remainingTokens);
    root.querySelectorAll('[data-quota-user-label]').forEach(label => {
      label.textContent = userNames[user] + '’s token budget';
    });
    quotaMap.querySelectorAll('[data-quota-client]').forEach(label => {
      label.textContent = userNames[user];
    });
    root.querySelectorAll('[data-quota-balance]').forEach(label => {
      label.textContent = formatTokens(balances[label.dataset.quotaBalance]);
    });
    quotaMap.querySelector('[data-quota-remaining]').textContent = balance;
    compactQuotaBalance.textContent = balance;

    quotaFlows.forEach(path => {
      const flow = path.getAttribute('data-quota-flow');
      const gateway = flow.endsWith('-a') ? 'a' : flow.endsWith('-b') ? 'b' : null;
      const admitted = lastQuotaResult && lastQuotaResult.kind === 'admitted' && gateway === lastQuotaResult.gateway;
      const rejected = lastQuotaResult && lastQuotaResult.kind === 'rejected' && gateway === lastQuotaResult.gateway;
      const show = Boolean((admitted && (flow === 'request-' + gateway || flow === 'route-' + gateway || flow === 'return-' + gateway)) ||
        (rejected && flow === 'request-' + gateway));
      path.classList.toggle('is-visible', show);
    });
    quotaRejects.forEach(marker => {
      marker.classList.toggle('is-visible', state === 'rejected' && marker.dataset.quotaReject === lastQuotaResult.gateway);
    });

    if (!lastQuotaResult) {
      quotaResults.forEach(element => { element.textContent = 'No request yet'; });
      compactQuotaResult.textContent = 'No request yet';
      announce(quotaStatus, userNames[user] + ' has ' + balance + ' available at either gateway.');
      return;
    }

    const { kind, gateway, cost } = lastQuotaResult;
    const gatewayName = gateway === 'a' ? 'Gateway A' : 'Gateway B';
    if (kind === 'rejected') {
      quotaResults.forEach(element => { element.textContent = 'Rejected · ' + cost + ' tokens'; });
      compactQuotaResult.textContent = 'Rejected · ' + cost + ' tokens';
      announce(quotaStatus, userNames[user] + ' has ' + balance + ' left. This request needs ' + cost + ' tokens, so it stopped at ' + gatewayName + '. No request was sent to inference.');
    } else {
      quotaResults.forEach(element => { element.textContent = 'Admitted · ' + cost + ' tokens'; });
      compactQuotaResult.textContent = 'Admitted · ' + cost + ' tokens';
      announce(quotaStatus, userNames[user] + ' has ' + balance + ' left. ' + gatewayName + ' admitted a ' + cost + '-token request and sent it to its selected inference destination.');
    }
  };

  quotaControls.querySelectorAll('[data-quota-send]').forEach(button => button.addEventListener('click', () => {
    const gateway = button.dataset.quotaSend;
    const cost = Number(button.dataset.quotaCost);
    const user = quotaUser.value;
    if (balances[user] >= cost) {
      balances[user] -= cost;
      lastQuotaResult = { kind: 'admitted', gateway, cost };
    } else {
      lastQuotaResult = { kind: 'rejected', gateway, cost };
    }
    renderQuota();
  }));
  quotaUser.addEventListener('change', () => {
    lastQuotaResult = null;
    renderQuota();
  });
  quotaControls.querySelector('[data-quota-reset]').addEventListener('click', () => {
    balances.alice = totalTokens;
    balances.bob = totalTokens;
    lastQuotaResult = null;
    renderQuota();
    announce(quotaStatus, 'Alice and Bob each have 300 tokens again.');
  });
  quotaControls.hidden = false;
  renderQuota();

  root.querySelectorAll('.gn-diagram-scroll').forEach(region => {
    region.addEventListener('keydown', event => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      const max = region.scrollWidth - region.clientWidth;
      if (max <= 0) return;
      event.preventDefault();
      const distance = Math.max(96, Math.round(region.clientWidth * 0.65));
      const left = event.key === 'Home' ? 0 : event.key === 'End' ? max :
        Math.max(0, Math.min(max, region.scrollLeft + (event.key === 'ArrowRight' ? distance : -distance)));
      region.scrollTo({ left, behavior: reduced.matches ? 'auto' : 'smooth' });
    });
  });
  // The live status explains each tier change; retain the static result labels only as a no-JavaScript fallback.
  root.classList.add('has-grid-interactions');
})();
