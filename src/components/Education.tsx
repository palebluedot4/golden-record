import { type Degree, resume } from "../content/resume.ts";
import { staggerStyle } from "../motion.ts";
import { Card, PeriodText } from "./primitives.tsx";
import { Section } from "./Section.tsx";

/** The degrees by school, each school where it first appears. */
const degreesBySchool = new Map<string, Degree[]>();
for (const degree of resume.education.degrees) {
  const degrees = degreesBySchool.get(degree.school);
  if (degrees) {
    degrees.push(degree);
  } else {
    degreesBySchool.set(degree.school, [degree]);
  }
}

/** Renders a gold card per school, with a purple panel for each degree. */
export function Education() {
  return (
    <Section id="education" heading={resume.education.heading}>
      <div className="schools">
        {[...degreesBySchool].map(([school, degrees], index) => (
          <Card
            key={school}
            tone="gold"
            className="school-card reveal"
            style={staggerStyle(index)}
            aria-labelledby={`school-${index}`}
          >
            <h3 id={`school-${index}`} className="school">
              {school}
            </h3>
            <ul className="entries">
              {degrees.map((degree) => (
                <Card
                  key={degree.degree}
                  tone="purple"
                  as="li"
                  className="entry"
                >
                  <div className="entry-text">
                    <p className="degree">{degree.degree}</p>
                    {degree.lab && <p className="lab">{degree.lab}</p>}
                  </div>
                  <p className="period">
                    <PeriodText period={degree.period} />
                  </p>
                </Card>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Section>
  );
}
