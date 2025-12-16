import { GenerateToolbar } from '@/components/generate/GenerateToolbar';
import { GenerateLeftSidebar } from '@/components/generate/GenerateLeftSidebar';
import { GenerateRightSidebar } from '@/components/generate/GenerateRightSidebar';
import { GeneratePreview } from '@/components/generate/GeneratePreview';
import { GenerateFooter } from '@/components/generate/GenerateFooter';

const Generate = () => {
  return (
    <div className="h-screen flex flex-col bg-background">
      <GenerateToolbar />
      <div className="flex-1 flex overflow-hidden">
        <GenerateLeftSidebar />
        <GeneratePreview />
        <GenerateRightSidebar />
      </div>
      <GenerateFooter />
    </div>
  );
};

export default Generate;
