import HomeStage from '@/components/home/HomeStage';
import HallOfChampions from '@/components/home/HallOfChampions';

export default function HomePage() {
  return (
    <div className="home-shell min-h-screen overflow-x-clip">
      <HomeStage />
      <HallOfChampions />
    </div>
  );
}
