import UploadZone from '@/components/UploadZone';
import VideoList from '@/components/VideoList';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen p-8 md:p-16 font-sans bg-background text-foreground transition-colors duration-500">
      <header className="max-w-6xl w-full mx-auto mb-16">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <div className="w-4 h-4 bg-white rounded-sm rotate-45" />
            </div>
            <h1 className="text-3xl font-bold tracking-tighter">
              StreamFlow
            </h1>
          </div>
          <AnimatedThemeToggler 
            variant="circle"
            className="p-2 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors border border-border bg-card shadow-sm" 
          />
        </div>
        <p className="text-xl text-muted-foreground max-w-2xl">
          A high-performance adaptive bitrate video streaming platform. 
          Upload your content and let our pipeline handle the rest.
        </p>
      </header>

      <main className="max-w-6xl w-full mx-auto space-y-20">
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Upload New Content</h2>
          </div>
          <UploadZone />
        </section>

        <section className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Your Library</h2>
          </div>
          <VideoList />
        </section>
      </main>

      <footer className="max-w-6xl w-full mx-auto mt-32 py-12 border-t border-border text-muted-foreground text-sm">
        <p>&copy; 2026 StreamFlow Architecture. All rights reserved.</p>
      </footer>
    </div>
  );
}
