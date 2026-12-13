import type { ReactElement } from 'react';
import { Button } from '@/components/ui/button';

function App() : ReactElement  {
  return (
    <>
      <h1 className="text-3xl font-bold text-blue-500">Recall</h1>
      <Button>Click me</Button>
    </>
  );
}

export default App;
