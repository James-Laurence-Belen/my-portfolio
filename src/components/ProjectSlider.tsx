// Project slider. For now it renders one static slide (the first project).
// Rotation, arrows, pause and the description overlay are added in the next steps.
import type { Project } from '../data/projects';

interface Props {
  projects: Project[];
}

export default function ProjectSlider({ projects }: Props) {
  const project = projects[0];
  if (!project) return null;

  return (
    <article className="mt-10 flex flex-col lg:mt-[min(57px,3.958vw)] lg:flex-row lg:gap-[min(56px,3.889vw)]">
      {/* Image: 604×518 in Figma. Gray placeholder until a real screenshot is added. */}
      <div className="aspect-[604/518] w-full lg:w-[min(604px,41.944vw)] lg:shrink-0">
        {project.image ? (
          <img
            src={project.image.src}
            width={project.image.width}
            height={project.image.height}
            alt={project.imageAlt}
            className="h-full w-full object-cover"
          />
        ) : (
          <div role="img" aria-label={project.imageAlt} className="h-full w-full bg-placeholder" />
        )}
      </div>

      {/* Text: centered beside the image on desktop. */}
      <div className="mt-8 flex flex-col lg:mt-0 lg:flex-1 lg:items-center lg:justify-center lg:text-center">
        {/* Name on its own line, then the tagline (as in Figma). */}
        <h3 className="font-title text-[36px] leading-[1.2] uppercase lg:text-[min(64px,4.444vw)]">
          <span className="block">{project.name}:</span> {project.tagline}
        </h3>
        <p className="mt-3 text-xl italic lg:-mt-[min(13px,0.903vw)] lg:text-[clamp(20px,1.667vw,24px)]">
          {project.techStack.join(', ')}
        </p>
        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 text-xl uppercase underline underline-offset-4 lg:mt-[min(24px,1.667vw)] lg:text-[clamp(20px,1.667vw,24px)]"
        >
          View on GitHub<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}
