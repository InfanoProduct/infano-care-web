import { connectMarketing, type Choices } from './marketing-events';

const pixelEvents = {
  page_view: 'PageView', view_item: 'ViewContent', add_to_cart: 'AddToCart',
  begin_checkout: 'InitiateCheckout', generate_lead: 'Lead',
  sign_up: 'CompleteRegistration', purchase: 'Purchase',
};

// Keep third-party JavaScript out of the Next.js document. The frame has an
// opaque origin, no parent URL or DOM access, and receives only curated messages.
function tagManager() {
  const frame = document.createElement('iframe');
  frame.hidden = true;
  frame.title = 'Optional marketing measurement';
  frame.sandbox.add('allow-scripts');
  frame.referrerPolicy = 'no-referrer';
  const channel = new MessageChannel();
  frame.srcdoc = `<!doctype html><meta name="referrer" content="no-referrer">
    <base href="https://infano.care/">
    <script>
      window.dataLayer = [];
      window.addEventListener('message', function receive(e) {
        if (e.source !== parent || !e.ports[0]) return;
        window.removeEventListener('message', receive);
        e.ports[0].onmessage = function (message) {
          if (message.data.ecommerce) dataLayer.push({ ecommerce: null });
          dataLayer.push(message.data);
        };
        dataLayer.push({'gtm.start': Date.now(), event:'gtm.js'});
        var script = document.createElement('script');
        script.async = true;
        script.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-TZ23QHHM';
        document.head.appendChild(script);
      });
    </script>`;
  frame.addEventListener('load', () => {
    frame.contentWindow?.postMessage('init', '*', [channel.port2]);
  }, { once: true });
  document.body.appendChild(frame);
  return {
    port: channel.port1,
    destroy() {
      channel.port1.close();
      frame.remove();
    },
  };
}

export function startMarketing(choices: Choices, allowed: () => boolean) {
  // The existing shared GTM container can load both analytics and ad tags.
  // For single-purpose permission contact only the requested vendor.
  const session = crypto.randomUUID?.();
  const gtm = choices.analytics && choices.ads ? tagManager() : null;
  const disconnect = connectMarketing((event) => {
    const commerce = event.event === 'purchase' ? event.ecommerce : undefined;
    gtm?.port.postMessage(commerce ? {
      ...event, ...commerce,
      ecommerce: { ...commerce, items: [{ item_name: 'Order', quantity: 1, price: commerce.value }] },
    } : event);
    if (choices.analytics && session) {
      const properties = {
        token: '0beaa745cfdd0f7034129b19eca5bcc2',
        distinct_id: session, time: Math.floor(Date.now() / 1000),
        $insert_id: commerce?.transaction_id ?? crypto.randomUUID(),
        page: event.page, ...commerce,
      };
      void fetch('https://api.mixpanel.com/track?ip=0', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true,
        body: JSON.stringify([{ event: event.event, properties }]),
      }).catch(() => undefined);
    }
    // With both purposes enabled, GTM owns the Meta mapping. Never fire twice.
    if (choices.ads && !gtm) {
      const params = new URLSearchParams({
        id: '870505078824287', ev: pixelEvents[event.event], noscript: '1',
        dl: 'https://infano.care/' + event.page,
      });
      if (commerce) {
        params.set('cd[value]', String(commerce.value));
        params.set('cd[currency]', commerce.currency);
        params.set('eid', commerce.transaction_id);
      }
      const pixel = new Image();
      pixel.referrerPolicy = 'no-referrer';
      pixel.src = 'https://www.facebook.com/tr?' + params;
    }
  }, allowed);
  return () => {
    disconnect();
    gtm?.destroy();
  };
}
