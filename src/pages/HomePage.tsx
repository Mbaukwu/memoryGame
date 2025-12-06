import { memo } from 'react';
import { PlayerForm } from '../components/Form/PlayerForm';
import Background from '../components/UI/Background';

export const HomePage = memo(() => {
  return (
    <Background>
      <PlayerForm />
    </Background>
  );
});
