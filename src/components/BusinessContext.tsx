import { Card, CardContent, CardHeader, CardTitle } from './ui';

export const keywords = [
  'Best gym in Kengeri', 'Gym near me', 'Fitness center in Kengeri',
  'Personal trainer in Kengeri', 'Weight loss gym in Kengeri', 'Ladies gym in Kengeri',
  'Best fitness center near RR Nagar', 'Body transformation gym Bangalore'
];

export const offers = [
  'Free 1 Day Trial', 'Monthly Membership Offer', '3 Months Transformation Program',
  'Personal Training Package', 'Couple Membership Offer', 'Student Fitness Offer'
];

export default function BusinessContext() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader><CardTitle className="text-sm">Target Keywords</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {keywords.map(kw => (
            <span key={kw} className="bg-green-500/10 text-green-400 text-xs px-2 py-1 rounded border border-green-500/20">{kw}</span>
          ))}
        </CardContent>
      </Card>
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader><CardTitle className="text-sm">Active Offers</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {offers.map(offer => (
            <div key={offer} className="text-sm text-gray-300 p-2 bg-gray-950 rounded border border-gray-800">{offer}</div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
