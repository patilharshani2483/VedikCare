import { useState } from 'react';
import { nutrition } from '../../content/site';
import { Tabs } from '../ui/Tabs';
import './product.css';

type View = 'serve' | 'hundred';

/** The pack's nutrition panel, faithfully reproduced. On small screens one column at a time. */
export function NutritionTable({ caption = true }: { caption?: boolean }) {
  const [view, setView] = useState<View>('serve');
  return (
    <div className={`ntable ntable--${view}`}>
      <div className="ntable__head">
        <div>
          <p className="ntable__title">Nutrition information</p>
          <p className="ntable__serving">{nutrition.serving}</p>
        </div>
        <Tabs label="Nutrition values per" value={view} onChange={setView} className="ntable__tabs" tabs={[{ id: 'serve', label: 'Per 36 g serve' }, { id: 'hundred', label: 'Per 100 g' }]} />
      </div>
      <table>
        {caption && <caption className="sr-only">Nutrition information per 100 g and per 36 g serve, with % of recommended daily allowance</caption>}
        <thead>
          <tr>
            <th scope="col">Nutrient</th>
            <th scope="col" className="ntable__c100">Per 100 g</th>
            <th scope="col" className="ntable__cserve">Per serve</th>
            <th scope="col">%RDA</th>
          </tr>
        </thead>
        <tbody>
          {nutrition.rows.map((r) => (
            <tr key={r.nutrient} className={'sub' in r && r.sub ? 'is-sub' : ''}>
              <th scope="row">{r.nutrient}</th>
              <td className="ntable__c100 tabular">{r.per100}</td>
              <td className="ntable__cserve tabular">{r.perServe}</td>
              <td className="tabular">{r.rda}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ntable__foot">{nutrition.footnote} {nutrition.batchNote}</p>
    </div>
  );
}
