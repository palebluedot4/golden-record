import { resume, type Role } from "../content/resume.ts";
import { withCode } from "../text.tsx";
import { Card, Chips, PeriodText } from "./primitives.tsx";
import { Section } from "./Section.tsx";

const { experience } = resume;

function Positions({ role }: { role: Role }) {
  return (
    <ol className="positions" aria-label={experience.positionsLabel}>
      {role.positions.map((position, index) => (
        <li
          key={position.title}
          className={index === 0 ? "is-current" : undefined}
        >
          <span className="position">{position.title}</span>
          <span className="period">
            <PeriodText period={position.period} />
          </span>
        </li>
      ))}
    </ol>
  );
}

function Scale({ role }: { role: Role }) {
  return (
    <ul className="scale-chips" aria-label={experience.scaleLabel}>
      {role.scale.map((item) => (
        <li key={item.figure}>
          <span className="scale-figure">{item.figure}</span>{" "}
          <span className="scale-label">{item.label}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Renders each employer as a gold card: the company, the positions and the
 * scale, over a purple panel for each area of the work.
 */
export function Experience() {
  return (
    <Section id="experience" heading={experience.heading}>
      {experience.roles.map((role, roleIndex) => (
        <Card
          key={role.company}
          tone="gold"
          className="outer reveal"
          aria-labelledby={`role-${roleIndex}`}
        >
          <header className="role-head">
            <h3 id={`role-${roleIndex}`} className="company">
              {role.company}
            </h3>
            <Positions role={role} />
            <Scale role={role} />
          </header>
          <div className="groups">
            {role.groups.map((group, groupIndex) => {
              const headingId = `role-${roleIndex}-group-${groupIndex}`;
              return (
                // Not in the tab order: a highlight's jump moves focus here.
                <Card
                  key={group.name}
                  tone="purple"
                  as="section"
                  id={group.id}
                  tabIndex={-1}
                  className="group"
                  aria-labelledby={headingId}
                >
                  <h4 id={headingId}>{group.name}</h4>
                  <ul className="group-items">
                    {group.items.map((item) => (
                      <li key={item}>{withCode(item)}</li>
                    ))}
                  </ul>
                  {group.stack && (
                    <Chips
                      items={group.stack}
                      label={experience.stackLabel}
                      className="group-stack"
                    />
                  )}
                </Card>
              );
            })}
          </div>
        </Card>
      ))}
    </Section>
  );
}
