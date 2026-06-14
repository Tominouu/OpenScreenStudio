import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from '@/stores/project-store';
import { Button } from '@/components/ui/Button';
import { formatDate, formatDuration } from '@/lib/utils';
import * as commands from '@/lib/commands';
import type { Project } from '@/types/project';

export function Dashboard() {
  const navigate = useNavigate();
  const { projects, setProjects, setCurrentProject } = useProjectStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const result = await commands.getProjects();
        setProjects(result);
      } catch (err) {
        console.error('Failed to load projects:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [setProjects]);

  const handleCreateProject = async () => {
    try {
      const project = await commands.createProject({
        name: `Project ${projects.length + 1}`,
        width: 1920,
        height: 1080,
        fps: 60,
      });
      setCurrentProject(project);
      navigate(`/editor/${project.id}`);
    } catch (err) {
      console.error('Failed to create project:', err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-surface-100">Projects</h1>
          <p className="text-surface-500 mt-1">Manage your recordings and edits</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => navigate('/recorder')}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mr-2"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="3" className="fill-recording" />
            </svg>
            New Recording
          </Button>
          <Button variant="secondary" onClick={handleCreateProject}>
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mr-2"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
            New Project
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="card h-48 animate-pulse bg-surface-900/50"
            >
              <div className="h-full flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-surface-700 border-t-accent-500 rounded-full animate-spin" />
              </div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface-800 flex items-center justify-center mb-4">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-surface-500"
            >
              <rect width="7" height="7" x="3" y="3" rx="1" />
              <rect width="7" height="7" x="14" y="3" rx="1" />
              <rect width="7" height="7" x="14" y="14" rx="1" />
              <rect width="7" height="7" x="3" y="14" rx="1" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-surface-300 mb-2">
            No projects yet
          </h3>
          <p className="text-surface-500 mb-6 max-w-md">
            Create a project to start editing, or record your screen directly.
          </p>
          <div className="flex gap-3">
            <Button onClick={() => navigate('/recorder')}>
              Start Recording
            </Button>
            <Button variant="secondary" onClick={handleCreateProject}>
              Create Project
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project: Project) => (
            <ProjectCard
              key={project.id}
              project={project}
              onClick={() => {
                setCurrentProject(project);
                navigate(`/editor/${project.id}`);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ProjectCard({
  project,
  onClick,
}: {
  project: Project;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="card card-hover text-left group"
    >
      <div className="aspect-video rounded-xl bg-surface-800 mb-3 overflow-hidden">
        {project.thumbnailPath ? (
          <img
            src={project.thumbnailPath}
            alt={project.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1"
              className="text-surface-600"
            >
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect width="15" height="14" x="1" y="5" rx="2" ry="2" />
            </svg>
          </div>
        )}
      </div>
      <h3 className="font-medium text-surface-200 group-hover:text-white transition-colors truncate">
        {project.name}
      </h3>
      <div className="flex items-center gap-3 mt-1.5 text-xs text-surface-500">
        <span>
          {project.width}x{project.height}
        </span>
        <span className="w-1 h-1 rounded-full bg-surface-700" />
        <span>{project.fps} FPS</span>
        {project.duration > 0 && (
          <>
            <span className="w-1 h-1 rounded-full bg-surface-700" />
            <span>{formatDuration(project.duration)}</span>
          </>
        )}
      </div>
      <div className="text-xs text-surface-600 mt-2">
        {formatDate(project.updatedAt)}
      </div>
    </button>
  );
}
