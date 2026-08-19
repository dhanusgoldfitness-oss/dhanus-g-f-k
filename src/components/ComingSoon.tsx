import { Card, CardContent, CardHeader, CardTitle } from './ui';
import { Construction } from 'lucide-react';

export default function ComingSoon({ moduleName }: { moduleName: string }) {
  return (
    <Card className="bg-gray-900 border-gray-800 flex flex-col items-center justify-center p-12 text-center">
      <Construction size={48} className="text-yellow-500 mb-4" />
      <CardHeader>
        <CardTitle>{moduleName} In Development</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-400">This module is currently under construction. Check back soon for updates!</p>
      </CardContent>
    </Card>
  );
}
