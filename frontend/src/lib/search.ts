import { faqs, ingredients, products } from '../content/site';
import legal from '../content/legal.json';

export interface SearchItem { title: string; text: string; to: string; kind: string }

const pages: SearchItem[] = [
  { kind: 'Page', title: 'Shop — VedikCare Protein Powder', text: 'Chocolate protein powder, box of 28 sachets, 24 g protein, price, add to cart, delivery', to: '/shop' },
  { kind: 'Page', title: 'Our Story', text: 'Founder Sakshi Singla, nutrition with a purpose, diabetes awareness, muscle health, made in Bharat', to: '/about' },
  { kind: 'Page', title: 'Ingredients & Nutrition', text: 'Proteins, botanicals, probiotic, nutrition table, RDA, energy, protein, sugar, fibre, fat, sodium', to: '/ingredients' },
  { kind: 'Page', title: 'How to use', text: 'Pour, shake, enjoy. 200 ml water or milk. After workout, morning, snack', to: '/#how-to-use' },
  { kind: 'Page', title: 'FAQs', text: 'Questions about the product, delivery, payment, invoice, tracking', to: '/faq' },
  { kind: 'Page', title: 'Contact us', text: 'Email, order help, bulk or business order, registered office Surat', to: '/contact' },
  { kind: 'Page', title: 'Track your order', text: 'Order number, email or mobile, order status, courier tracking', to: '/track' },
  ...Object.values(legal).map((d) => ({ kind: 'Policy', title: d.title, text: d.description, to: d.path })),
];

export const searchIndex: SearchItem[] = [
  ...products.map((p) => ({ kind: p.inStock ? 'Product' : 'Coming soon', title: p.fullName, text: `${p.flavour} ${p.description} ${p.pack}`, to: p.inStock ? '/shop' : '/shop#flavours' })),
  ...ingredients.map((i) => ({ kind: 'Ingredient', title: i.name, text: `${i.group} — ${i.text}`, to: `/ingredients#${i.id}` })),
  ...faqs.map((f) => ({ kind: 'FAQ', title: f.q, text: f.a, to: '/faq' })),
  ...pages,
];

export function search(query: string): SearchItem[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return searchIndex
    .map((item) => {
      const title = item.title.toLowerCase();
      const body = item.text.toLowerCase();
      let score = 0;
      for (const t of terms) {
        if (title.includes(t)) score += title.startsWith(t) ? 6 : 4;
        else if (body.includes(t)) score += 1;
        else return { item, score: -1 };
      }
      return { item, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map((r) => r.item);
}
