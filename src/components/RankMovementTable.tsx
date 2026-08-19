import { Card, CardContent, CardHeader, CardTitle } from './ui';

const rankData = [
  { keyword: 'Web SEO Optimization', rank: 3, movement: '+1' },
  { keyword: 'Content Ranking', rank: 1, movement: '0' },
  { keyword: 'Website Speed', rank: 5, movement: '-1' },
];

export default function RankMovementTable() {
  return (
    <Card className="bg-card p-8 shadow-sm rounded-[28px] border-none">
      <CardHeader className="p-0 mb-6">
        <CardTitle className="text-xl font-bold">Local Rank Movements</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-text-sub border-b border-soft-gray">
              <th className="text-left pb-4">Keyword</th>
              <th className="text-right pb-4">Rank</th>
              <th className="text-right pb-4">Change</th>
            </tr>
          </thead>
          <tbody>
            {rankData.map((row, i) => (
              <tr key={i} className="border-b border-soft-gray last:border-none">
                <td className="py-4 text-text-main font-medium">{row.keyword}</td>
                <td className="py-4 text-right text-primary-blue font-bold">{row.rank}</td>
                <td className={`py-4 text-right font-bold ${row.movement.startsWith('+') ? 'text-success-green' : row.movement === '0' ? 'text-text-sub' : 'text-alert-red'}`}>
                  {row.movement}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
