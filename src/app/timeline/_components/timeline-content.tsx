"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { format, differenceInMonths } from "date-fns";
import { ExternalLink, Github, ArrowUpRight, Clock, Calendar } from "lucide-react";
import { IProjectProps } from "@/types";

interface GanttChartProps {
  projects: IProjectProps[];
}

export default function GanttChart({ projects }: GanttChartProps) {
  if (projects.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="text-muted-foreground text-lg mb-4">No projects found</div>
        <div className="text-muted-foreground/70 text-sm">Try checking back later</div>
      </div>
    );
  }

  const now = new Date();

  const getStartDate = (p: IProjectProps) => new Date(p.startedDevelopmentAt || p.developedAt);

  const getEndDate = (p: IProjectProps) => {
    if (p.operated === "true") return now;
    return p.endedDevelopmentAt ? new Date(p.endedDevelopmentAt) : now;
  };

  const allDates = projects.flatMap((p) => [getStartDate(p), getEndDate(p)]);
  let minDate = new Date(Math.min(...allDates.map((d) => d.getTime())));
  let maxDate = new Date(Math.max(...allDates.map((d) => d.getTime())));

  // Padding: 3 months before and after
  minDate = new Date(minDate.getFullYear(), minDate.getMonth() - 3, 1);
  maxDate = new Date(maxDate.getFullYear(), maxDate.getMonth() + 4, 0);

  const totalMs = maxDate.getTime() - minDate.getTime();

  const projectBars = projects.map((p) => {
    const start = getStartDate(p);
    const end = getEndDate(p);
    const left = ((start.getTime() - minDate.getTime()) / totalMs) * 100;
    const width = ((end.getTime() - start.getTime()) / totalMs) * 100;
    const durationMonths = differenceInMonths(end, start) + 1;
    return { project: p, left, width, start, end, durationMonths };
  });

  // Generate month/year grid markers
  const markers: {
    year: number;
    month: number;
    position: number;
    isYearStart: boolean;
    label: string | null;
  }[] = [];

  const startYear = minDate.getFullYear();
  const endYear = maxDate.getFullYear();

  for (let y = startYear; y <= endYear; y++) {
    for (let m = 0; m < 12; m++) {
      const date = new Date(y, m, 1);
      if (date >= minDate && date <= maxDate) {
        const position = ((date.getTime() - minDate.getTime()) / totalMs) * 100;
        markers.push({
          year: y,
          month: m,
          position,
          isYearStart: m === 0,
          label: m === 0 ? String(y) : null,
        });
      }
    }
  }

  const todayPosition = ((now.getTime() - minDate.getTime()) / totalMs) * 100;
  const showTodayLine = todayPosition >= 0 && todayPosition <= 100;

  const totalDevMonths = projectBars.reduce((sum, bar) => sum + bar.durationMonths, 0);
  const liveProjects = projects.filter((p) => p.operated === "true").length;

  return (
    <div className="space-y-8">
      {/* Stats & Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            <span>{projects.length} projects</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            <span>{totalDevMonths} months of development</span>
          </div>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
            <span className="text-muted-foreground">Live</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-blue-500/80" />
            <span className="text-muted-foreground">Completed</span>
          </div>
        </div>
      </div>

      {/* Chart Container */}
      <div className="overflow-x-auto pb-4 -mx-4 px-4">
        <div className="min-w-[900px]">
          {/* Header */}
          <div className="flex mb-3">
            <div className="w-60 flex-shrink-0 pr-4">
              <div className="text-sm font-medium text-muted-foreground pl-3">Project</div>
            </div>
            <div className="flex-1 relative h-10 border-b border-border">
              {markers.map((m) => (
                <div
                  key={`header-${m.year}-${m.month}`}
                  className={`absolute top-0 bottom-0 ${m.isYearStart ? "border-l border-border/60" : "border-l border-border/15"}`}
                  style={{ left: `${m.position}%` }}>
                  {m.label && <span className="absolute top-0 left-1.5 text-xs font-semibold text-muted-foreground">{m.label}</span>}
                </div>
              ))}
            </div>
          </div>

          {/* Rows */}
          <div className="space-y-1.5">
            {projectBars.map((bar, index) => {
              const p = bar.project;
              const isLive = p.operated === "true";

              return (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 15 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.06 }}
                  className="flex group/row">
                  {/* Left Panel */}
                  <div className="w-60 flex-shrink-0 pr-4 py-1.5">
                    <div className="flex items-center gap-3 bg-card/40 rounded-xl p-2.5 border border-border/40 group-hover/row:border-accent/30 group-hover/row:bg-card/70 transition-all duration-300">
                      <div className="relative w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 border border-border/50">
                        <Image src={p.thumbnail?.url || "/placeholder-project.jpg"} alt={p.title} fill className="object-cover" sizes="32px" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <Link href={`/projects/${p.slug}`}>
                          <h4 className="text-sm font-semibold text-foreground truncate group-hover/row:text-accent transition-colors duration-300">
                            {p.title}
                          </h4>
                        </Link>
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground mt-0.5">
                          <span className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-emerald-400" : "bg-blue-400"}`} />
                          <span>{format(bar.start, "MMM yyyy")}</span>
                          <span className="text-muted-foreground/50">-</span>
                          <span>{isLive ? "Present" : format(bar.end, "MMM yyyy")}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Chart Area */}
                  <div className="flex-1 relative h-14 py-1.5">
                    {/* Grid Lines */}
                    {markers.map((m) => (
                      <div
                        key={`grid-${m.year}-${m.month}`}
                        className={`absolute top-0 bottom-0 ${m.isYearStart ? "border-l border-border/40" : "border-l border-border/10"}`}
                        style={{ left: `${m.position}%` }}
                      />
                    ))}

                    {/* Today Indicator */}
                    {showTodayLine && (
                      <div className="absolute top-0 bottom-0 border-l border-dashed border-red-400/60 z-10" style={{ left: `${todayPosition}%` }}>
                        <span className="absolute -top-1 -translate-x-1/2 text-[9px] font-medium text-red-400/80 whitespace-nowrap">Today</span>
                      </div>
                    )}

                    {/* Bar */}
                    <div className="relative h-full flex items-center">
                      <motion.div
                        initial={{ scaleX: 0, opacity: 0 }}
                        whileInView={{ scaleX: 1, opacity: 1 }}
                        viewport={{ once: true, margin: "-50px" }}
                        transition={{
                          duration: 0.8,
                          delay: index * 0.06 + 0.15,
                          ease: "easeOut",
                        }}
                        className="absolute top-1/2 -translate-y-1/2 h-7 rounded-full cursor-pointer origin-left group/bar"
                        style={{
                          left: `${bar.left}%`,
                          width: `${bar.width}%`,
                        }}>
                        <div
                          className={`h-full rounded-full relative overflow-hidden ${
                            isLive ? "bg-gradient-to-r from-emerald-500/80 to-emerald-400/50" : "bg-gradient-to-r from-blue-500/80 to-blue-400/50"
                          } group-hover/bar:brightness-125 transition-all duration-300 shadow-sm`}>
                          {/* Subtle stripe texture */}
                          <div className="absolute inset-0 opacity-[0.15] bg-[repeating-linear-gradient(45deg,transparent,transparent_8px,rgba(255,255,255,0.15)_8px,rgba(255,255,255,0.15)_16px)]" />
                        </div>

                        {/* Tooltip */}
                        <div className="absolute bottom-full left-0 mb-2 opacity-0 group-hover/bar:opacity-100 transition-all duration-200 pointer-events-none z-30 translate-y-1 group-hover/bar:translate-y-0">
                          <div className="bg-card/95 border border-border rounded-xl p-3 shadow-2xl backdrop-blur-sm min-w-[260px]">
                            <div className="flex items-center gap-2 mb-1.5">
                              <h5 className="font-semibold text-sm text-foreground">{p.title}</h5>
                              <span
                                className={`px-1.5 py-0.5 rounded-full text-[10px] font-medium ${
                                  isLive ? "bg-emerald-500/20 text-emerald-400" : "bg-blue-500/20 text-blue-400"
                                }`}>
                                {isLive ? "Live" : "Completed"}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                              <Clock className="w-3 h-3" />
                              <span>
                                {format(bar.start, "MMM yyyy")} -{isLive ? " Present" : ` ${format(bar.end, "MMM yyyy")}`}
                              </span>
                              <span className="text-accent font-medium">
                                ({bar.durationMonths} mo
                                {bar.durationMonths > 1 ? "s" : ""})
                              </span>
                            </div>
                            {!!p.technologies?.length && (
                              <div className="flex flex-wrap gap-1 mb-2">
                                {p.technologies.slice(0, 5).map((tech, i) => (
                                  <span key={i} className="px-1.5 py-0.5 bg-muted/50 rounded text-[10px] text-muted-foreground border border-border">
                                    {tech}
                                  </span>
                                ))}
                                {p.technologies.length > 5 && (
                                  <span className="px-1.5 py-0.5 bg-accent/20 rounded text-[10px] text-primary-foreground">
                                    +{p.technologies.length - 5}
                                  </span>
                                )}
                              </div>
                            )}
                            <div className="flex items-center gap-3 pt-2 border-t border-border">
                              {p.demo && (
                                <Link
                                  href={p.demo}
                                  target="_blank"
                                  className="text-[10px] text-accent flex items-center gap-0.5 hover:underline pointer-events-auto">
                                  <ExternalLink className="w-3 h-3" /> Demo
                                </Link>
                              )}
                              {p.github && (
                                <Link
                                  href={p.github}
                                  target="_blank"
                                  className="text-[10px] text-muted-foreground flex items-center gap-0.5 hover:text-foreground hover:underline pointer-events-auto">
                                  <Github className="w-3 h-3" /> Code
                                </Link>
                              )}
                              <Link
                                href={`/projects/${p.slug}`}
                                className="text-[10px] text-accent flex items-center gap-0.5 hover:underline ml-auto pointer-events-auto">
                                Details <ArrowUpRight className="w-3 h-3" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="text-center text-xs text-muted-foreground/60 pt-4">Horizontal scroll to explore the full timeline</div>
    </div>
  );
}
