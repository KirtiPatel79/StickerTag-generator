import { useEffect, useRef } from 'react';
import { useEditorStore } from '@/stores/editorStore';
import { EditorCanvas, EditorCanvasRef } from '@/components/editor/EditorCanvas';
import { LeftSidebar } from '@/components/editor/LeftSidebar';
import { RightSidebar } from '@/components/editor/RightSidebar';
import { Toolbar } from '@/components/editor/Toolbar';
import { EditorFooter } from '@/components/editor/EditorFooter';

const Editor = () => {
  const { undo, redo, deleteElement, selectedElementId, saveToHistory } = useEditorStore();
  const canvasRef = useRef<EditorCanvasRef>(null);

  useEffect(() => { saveToHistory(); }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); if (e.shiftKey) redo(); else undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementId) { e.preventDefault(); deleteElement(selectedElementId); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo, deleteElement, selectedElementId]);

  return (
    <div className="h-screen flex flex-col bg-background">
      <Toolbar />
      <div className="flex-1 flex overflow-hidden">
        <LeftSidebar />
        <EditorCanvas ref={canvasRef} />
        <RightSidebar />
      </div>
      <EditorFooter canvasContainerRef={canvasRef.current?.containerRef || { current: null }} />
    </div>
  );
};

export default Editor;
