import { useEffect, useId, useState } from 'react';
import { etaLabel, useShippingQuote } from '../../hooks/useShippingQuote';
import { KEYS, session } from '../../lib/storage';
import { ONLY_GUJARAT } from '../../lib/validation';
import { Icon } from '../ui/Icon';

/** Live delivery check against the existing courier-quote endpoint. */
export function PincodeCheck({ qty }: { qty: number }) {
  const id = useId();
  const [pin, setPin] = useState('');
  useEffect(() => setPin(session.get(KEYS.pincode) ?? ''), []);
  const q = useShippingQuote(pin, qty);
  useEffect(() => { if (/^[1-9]\d{5}$/.test(pin)) session.set(KEYS.pincode, pin); }, [pin]);
  const eta = etaLabel(q);

  return (
    <div className="pin">
      <label htmlFor={id} className="pin__label"><Icon name="pin" /> Check delivery</label>
      <div className="pin__row">
        <input
          id={id}
          className="pin__input tabular"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          placeholder="6-digit pincode"
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
          aria-describedby={`${id}-r`}
        />
        <span className="pin__state" aria-hidden="true">{q.status === 'loading' && <span className="spinner" />}</span>
      </div>
      <p id={`${id}-r`} className={`pin__result pin__result--${q.status}`} role="status">
        {q.status === 'idle' && 'Enter your pincode to see if we deliver to you.'}
        {q.status === 'loading' && 'Checking…'}
        {q.status === 'ok' && (
          <>
            <Icon name="check" /> We deliver here · free with online payment{eta ? ` · ${eta}` : ''}
            {!q.cod && ' · prepaid only'}
          </>
        )}
        {q.status === 'not_serviceable' && `Sorry, we can’t deliver to ${pin} yet. ${ONLY_GUJARAT}`}
        {q.status === 'unavailable' && 'We couldn’t check this pincode right now. You can still order — we’ll confirm at checkout.'}
      </p>
    </div>
  );
}
