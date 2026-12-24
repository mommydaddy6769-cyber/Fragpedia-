import { useState, useMemo, useEffect, useRef } from "react";
import type p5 from "p5";
import { ChevronLeft, Grid, List, Heart, Sparkles, FlaskConical, BookOpen, ChevronRight, Wine, Trophy } from "lucide-react";
import { clsx } from "clsx";
import { Link } from "@/router";
import { noteProfiles, getNoteFamilies, getNotesByFamily, getNoteBySlug } from "@data/noteProfiles";
import { initialFragrances } from "@data/initialFragrances";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Chip } from "@components/ui/Chip";
import { Modal } from "@components/ui/Modal";
import { SearchInput } from "@components/ui/SearchInput";
import { useLocalStorage } from "@hooks/useLocalStorage";
import { useHaptics } from "@hooks/useHaptics";

const FAMILIES = getNoteFamilies();

export function NoteEncyclopediaPage() {
  const { trigger: triggerHaptic } = useHaptics();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFamily, setSelectedFamily] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedNote, setSelectedNote] = useState<string | null>(null);
  const [generativeSeed, setGenerativeSeed] = useState(1);
  const [showGenerativeModal, setShowGenerativeModal] = useState(false);

  const [favorites, setFavorites] = useLocalStorage<string[]>("fragpedia-favorite-notes", []);

  const toggleFavorite = (slug: string) => {
    setFavorites((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]);
    triggerHaptic(favorites.includes(slug) ? "tap" : "success");
  };

  const filteredNotes = useMemo(() => {
    let result = noteProfiles;

    if (selectedFamily !== "all") {
      result = result.filter((n) => n.family === selectedFamily);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (n) =>
          n.name.toLowerCase().includes(q) ||
          n.family.toLowerCase().includes(q) ||
          n.description.toLowerCase().includes(q) ||
          n.pairings.some((p) => p.toLowerCase().includes(q)) ||
          n.substitutes.some((s) => s.toLowerCase().includes(q)) ||
          n.famousFragrances.some((f) => f.toLowerCase().includes(q))
      );
    }

    return result;
  }, [searchQuery, selectedFamily]);

  const noteFragrances = useMemo(() => {
    if (!selectedNote) return [];
    const note = getNoteBySlug(selectedNote);
    if (!note) return [];
    return initialFragrances
      .filter((f) => {
        const allNotes = [...f.notes.top, ...f.notes.heart, ...f.notes.base].map((n) => n.toLowerCase());
        return allNotes.includes(note.name.toLowerCase());
      })
      .slice(0, 8);
  }, [selectedNote]);

  // Generative art canvas ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const p5InstanceRef = useRef<InstanceType<typeof p5> | null>(null);

  // Initialize p5.js for generative art
  useEffect(() => {
    if (!canvasRef.current || p5InstanceRef.current) return;

    // Dynamically import p5
    import("p5").then((p5Module) => {
      const p5 = p5Module.default;

      const sketch = (p: InstanceType<typeof p5>) => {
        let particles: any[] = [];
        let noiseOffset = 0;

        p.setup = () => {
          const canvas = p.createCanvas(canvasRef.current!.width, canvasRef.current!.height);
          canvas.parent(canvasRef.current!);
          p.pixelDensity(1);
          p.noiseSeed(generativeSeed);
          p.randomSeed(generativeSeed);

          // Create initial particles
          const note = getNoteBySlug(selectedNote || "");
          const hue = typeof note?.color === "number" ? note.color : 200;
          const particleCount = 150;

          for (let i = 0; i < particleCount; i++) {
            particles.push({
              x: p.random(p.width),
              y: p.random(p.height),
              vx: p.random(-0.5, 0.5),
              vy: p.random(-0.5, 0.5),
              size: p.random(2, 6),
              hue: hue + p.random(-30, 30),
              saturation: p.random(40, 80),
              lightness: p.random(30, 70),
              alpha: p.random(0.3, 0.8),
              connections: [] as number[],
            });
          }
        };

        p.draw = () => {
          p.clear();
          p.background(247, 244, 239, 0); // paper color with transparency

          // Update and draw particles
          particles.forEach((particle, i) => {
            // Noise-based movement
            const noiseX = p.noise(particle.x * 0.005, particle.y * 0.005, noiseOffset);
            const noiseY = p.noise(particle.x * 0.005 + 1000, particle.y * 0.005 + 1000, noiseOffset);

            particle.vx += (noiseX - 0.5) * 0.02;
            particle.vy += (noiseY - 0.5) * 0.02;
            particle.vx *= 0.98;
            particle.vy *= 0.98;

            particle.x += particle.vx;
            particle.y += particle.vy;

            // Wrap around edges
            if (particle.x < 0) particle.x = p.width;
            if (particle.x > p.width) particle.x = 0;
            if (particle.y < 0) particle.y = p.height;
            if (particle.y > p.height) particle.y = 0;

            // Draw particle
            p.noStroke();
            p.fill(particle.hue, particle.saturation, particle.lightness, particle.alpha * 255);
            p.circle(particle.x, particle.y, particle.size);

            // Draw connections to nearby particles
            p.stroke(particle.hue, particle.saturation, particle.lightness, particle.alpha * 100);
            p.strokeWeight(0.5);
            particles.forEach((other, j) => {
              if (i >= j) return;
              const dx = particle.x - other.x;
              const dy = particle.y - other.y;
              const dist = p.sqrt(dx * dx + dy * dy);
              if (dist < 80) {
                p.line(particle.x, particle.y, other.x, other.y);
              }
            });
          });

          noiseOffset += 0.002;
        };

        p.windowResized = () => {
          if (canvasRef.current) {
            p.resizeCanvas(canvasRef.current.width, canvasRef.current.height);
          }
        };
      };

      p5InstanceRef.current = new p5(sketch);
    });
  }, [selectedNote, generativeSeed]);

  // Re-create p5 instance when note or seed changes
  useEffect(() => {
    if (p5InstanceRef.current) {
      (p5InstanceRef.current as InstanceType<typeof p5>).remove();
      p5InstanceRef.current = null;
    }
  }, [selectedNote, generativeSeed]);

  const handleNoteClick = (slug: string) => {
    setSelectedNote(slug);
    setGenerativeSeed(Math.floor(Math.random() * 10000));
    setShowGenerativeModal(true);
    triggerHaptic("select");
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-16 z-30 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="editorial-serif text-3xl sm:text-4xl text-ink">Note Encyclopedia</h1>
              <p className="mt-1 text-ash-600 font-mono text-[var(--text-mono-small)]">
                {noteProfiles.length} curated profiles • {FAMILIES.length} families • Chemistry, history & generative art
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 border border-ash-200 rounded-lg overflow-hidden">
                <button onClick={() => setViewMode("grid")} className={clsx("p-2 transition-colors", viewMode === "grid" ? "bg-ink text-paper" : "text-ash-500 hover:text-ink")} aria-label="Grid view" aria-pressed={viewMode === "grid"}><Grid className="w-5 h-5" /></button>
                <button onClick={() => setViewMode("list")} className={clsx("p-2 transition-colors", viewMode === "list" ? "bg-ink text-paper" : "text-ash-500 hover:text-ink")} aria-label="List view" aria-pressed={viewMode === "list"}><List className="w-5 h-5" /></button>
              </div>
            </div>
          </div>

          {/* Search & Family Filter */}
          <div className="mt-4 flex flex-col sm:flex-row gap-4">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search notes... (name, family, pairings, famous fragrances)"
              className="flex-1"
            />
            <select
              value={selectedFamily}
              onChange={(e) => setSelectedFamily(e.target.value)}
              className="px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono-small)] focus-luxury min-w-[180px]"
              aria-label="Filter by family"
            >
              <option value="all">All Families</option>
              {FAMILIES.map((family) => (
                <option key={family} value={family}>{family}</option>
              ))}
            </select>
          </div>

          {/* Family Chips */}
          <div className="mt-4 flex flex-wrap gap-2">
            {["all", ...FAMILIES].map((family) => (
              <Chip
                key={family}
                variant={selectedFamily === family ? "accent" : "default"}
                size="sm"
                onClick={() => setSelectedFamily(family)}
                className="font-mono text-[var(--text-mono-small)] cursor-pointer"
                style={{ "--accent-color": "hsl(200 60% 45%)" } as React.CSSProperties}
              >
                {family === "all" ? "All" : family}
                <span className="ml-1 px-1.5 py-0.5 bg-ash-200 rounded-full">
                  {family === "all" ? noteProfiles.length : getNotesByFamily(family as any).length}
                </span>
              </Chip>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Notes Grid/List */}
        {filteredNotes.length === 0 ? (
          <PaperSurface className="p-12 sm:p-16 lg:p-24 text-center animate-atelier-reveal">
            <div className="mx-auto max-w-md">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-ash-100 flex items-center justify-center" aria-hidden="true">
                <FlaskConical className="w-10 h-10 text-ash-400" />
              </div>
              <h2 className="editorial-serif text-2xl sm:text-3xl text-ink mb-3">No Notes Found</h2>
              <p className="text-ash-600 mb-6 leading-relaxed">Try adjusting your search or filter.</p>
            </div>
          </PaperSurface>
        ) : (
          <>
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
                {filteredNotes.map((note, index) => {
                  const hue = typeof note.color === "number" ? note.color : 200;
                  const isFavorite = favorites.includes(note.slug);
                  return (
                    <button
                      key={note.slug}
                      onClick={() => handleNoteClick(note.slug)}
                      className={clsx(
                        "relative aspect-square rounded-xl overflow-hidden group focus-luxury animate-atelier-reveal",
                        "before:content-[''] before:absolute before:inset-0 before:bg-gradient-to-t before:from-ink/60 before:via-transparent before:to-transparent before:opacity-0 group-hover:before:opacity-100 before:transition-opacity"
                      )}
                      style={{ animationDelay: `${Math.min(index, 30) * 30}ms`, "--note-hue": hue } as React.CSSProperties}
                    >
                      <div className="absolute inset-0 bg-[hsl(var(--note-hue)_60%_45%)] opacity-20" aria-hidden="true" />
                      <img
                        src={`https://picsum.photos/seed/${note.slug}/300/300.jpg`}
                        alt=""
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        aria-hidden="true"
                      />
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <div className="flex items-center justify-between">
                          <p className="font-display text-sm text-paper drop-shadow-sm">{note.name}</p>
                          <button
                            onClick={(e) => { e.stopPropagation(); toggleFavorite(note.slug); }}
                            className="p-1.5 bg-paper/90 rounded-lg text-ash-400 hover:text-red-500 transition-colors"
                            aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
                          >
                            <Heart className={clsx("w-4 h-4", isFavorite && "fill-current")} style={{ color: isFavorite ? "red" : "currentColor" }} />
                          </button>
                        </div>
                        <p className="font-mono text-[var(--text-mono-small)] text-paper/80 capitalize mt-1">{note.family}</p>
                      </div>
                      <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="px-2 py-0.5 bg-paper/90 rounded-full font-mono text-[var(--text-mono-small)] text-ink capitalize">{note.type}</span>
                        <span className="px-2 py-0.5 bg-paper/90 rounded-full font-mono text-[var(--text-mono-small)] text-ink capitalize">{note.strength}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredNotes.map((note, index) => {
                  const hue = typeof note.color === "number" ? note.color : 200;
                  const isFavorite = favorites.includes(note.slug);
                  return (
                    <button
                      key={note.slug}
                      onClick={() => handleNoteClick(note.slug)}
                      className={clsx(
                        "w-full text-left p-4 flex items-center gap-4 bg-surface rounded-xl hover:bg-ash-50 transition-colors group animate-atelier-reveal",
                        "before:content-[''] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-[hsl(var(--note-hue)_60%_45%)]"
                      )}
                      style={{ animationDelay: `${Math.min(index, 30) * 30}ms`, "--note-hue": hue } as React.CSSProperties}
                    >
                      <div className="w-16 h-16 rounded-lg bg-[hsl(var(--note-hue)_60%_45%)] flex items-center justify-center flex-shrink-0" aria-hidden="true">
                        <FlaskConical className="w-8 h-8 text-paper" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-display text-lg text-ink group-hover:text-gold-600 transition-colors truncate">{note.name}</p>
                            <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{note.family} • {note.type} • {note.strength}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button onClick={(e) => { e.stopPropagation(); toggleFavorite(note.slug); }} className="p-1.5 text-ash-400 hover:text-red-500 transition-colors" aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}><Heart className={clsx("w-5 h-5", isFavorite && "fill-current")} style={{ color: isFavorite ? "red" : "currentColor" }} /></button>
                            <ChevronRight className="w-5 h-5 text-ash-400 group-hover:text-ink transition-colors" />
                          </div>
                        </div>
                        <p className="text-ash-600 text-sm mt-1 line-clamp-2">{note.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {note.pairings.slice(0, 3).map((p) => (
                            <Chip key={p} variant="default" size="sm" className="font-mono text-[var(--text-mono-small)]">{p}</Chip>
                          ))}
                          {note.pairings.length > 3 && <Chip variant="default" size="sm" className="font-mono text-[var(--text-mono-small)]">+{note.pairings.length - 3} more</Chip>}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* Generative Art Modal */}
      <Modal
        isOpen={showGenerativeModal}
        onClose={() => setShowGenerativeModal(false)}
        size="xl"
        title={selectedNote ? getNoteBySlug(selectedNote)?.name || "Olfactory Constellation" : "Olfactory Constellation"}
        description="Generative visualization — each seed reveals a unique molecular dance"
      >
        {selectedNote && (
          <div className="space-y-6" style={{ "--accent-color": `hsl(${typeof getNoteBySlug(selectedNote)?.color === "number" ? getNoteBySlug(selectedNote)!.color : 200} 60% 45%)` } as React.CSSProperties}>
            <div className="relative aspect-square rounded-xl bg-paper overflow-hidden">
              <canvas ref={canvasRef} className="w-full h-full" aria-label="Generative olfactory constellation" />
              <div className="absolute inset-0 bg-gradient-to-t from-paper/50 via-transparent to-transparent pointer-events-none" aria-hidden="true" />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <MagneticButton variant="secondary" size="sm" onClick={() => setGenerativeSeed((s) => Math.max(1, s - 1))}><ChevronLeft className="w-4 h-4" /></MagneticButton>
                <div className="px-4 py-2 bg-ash-100 rounded-lg font-mono text-[var(--text-mono)] text-ink">Seed: {generativeSeed}</div>
                <MagneticButton variant="secondary" size="sm" onClick={() => setGenerativeSeed((s) => s + 1)}><ChevronRight className="w-4 h-4" /></MagneticButton>
                <MagneticButton variant="ghost" size="sm" onClick={() => setGenerativeSeed(Math.floor(Math.random() * 10000))}><Sparkles className="w-4 h-4 mr-1" />Random</MagneticButton>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="99999"
                  value={generativeSeed}
                  onChange={(e) => setGenerativeSeed(parseInt(e.target.value) || 1)}
                  className="w-24 px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury text-center"
                />
                <MagneticButton variant="primary" size="sm" onClick={() => { /* re-render */ }}>
                  <Sparkles className="w-4 h-4 mr-1" />Regenerate
                </MagneticButton>
              </div>
            </div>

            <PaperSurface className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="font-display text-xl text-ink" style={{ color: `hsl(${typeof getNoteBySlug(selectedNote)?.color === "number" ? getNoteBySlug(selectedNote)!.color : 200} 60% 45%)` }}>●</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Hue</p>
              </div>
              <div className="text-center">
                <p className="font-display text-xl text-ink">{getNoteBySlug(selectedNote)?.family}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Family</p>
              </div>
              <div className="text-center">
                <p className="font-display text-xl text-ink">{getNoteBySlug(selectedNote)?.type}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Type</p>
              </div>
              <div className="text-center">
                <p className="font-display text-xl text-ink">{getNoteBySlug(selectedNote)?.strength}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Strength</p>
              </div>
            </PaperSurface>
          </div>
        )}
      </Modal>

      {/* Note Detail Modal */}
      <Modal
        isOpen={!!selectedNote && !showGenerativeModal}
        onClose={() => setSelectedNote(null)}
        size="xl"
        title={selectedNote ? getNoteBySlug(selectedNote)?.name || "Note Details" : "Note Details"}
      >
        {selectedNote && (() => {
          const note = getNoteBySlug(selectedNote);
          if (!note) return null;
          const hue = typeof note.color === "number" ? note.color : 200;
          return (
            <div className="space-y-6 max-h-[80vh] overflow-y-auto" style={{ "--note-hue": hue } as React.CSSProperties}>
              <div className="flex items-start gap-6">
                <div className="w-24 h-24 rounded-xl bg-[hsl(var(--note-hue)_60%_45%)] flex items-center justify-center flex-shrink-0" aria-hidden="true">
                  <FlaskConical className="w-12 h-12 text-paper" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <Chip variant="accent" size="sm" className="font-mono text-[var(--text-mono-small)]">{note.family}</Chip>
                    <Chip variant="default" size="sm" className="font-mono text-[var(--text-mono-small)] capitalize">{note.type}</Chip>
                    <Chip variant="default" size="sm" className="font-mono text-[var(--text-mono-small)] capitalize">{note.strength}</Chip>
                  </div>
                  <p className="text-ash-700 leading-relaxed">{note.description}</p>
                </div>
                <button onClick={() => { setShowGenerativeModal(true); setGenerativeSeed(Math.floor(Math.random() * 10000)); }} className="p-2 text-ash-400 hover:text-gold-600" aria-label="View generative art"><Sparkles className="w-6 h-6" /></button>
              </div>

              {note.chemistry && (
                <PaperSurface className="p-4">
                  <h3 className="font-display text-lg text-ink mb-3 flex items-center gap-2"><FlaskConical className="w-5 h-5" style={{ color: `hsl(${hue} 60% 45%)` }} />Chemistry</h3>
                  <dl className="grid grid-cols-2 gap-4 font-mono text-[var(--text-mono-small)]">
                    {note.chemistry.cas && (<><dt className="text-ash-500">CAS</dt><dd className="text-ink">{note.chemistry.cas}</dd></>)}
                    {note.chemistry.formula && (<><dt className="text-ash-500">Formula</dt><dd className="text-ink">{note.chemistry.formula}</dd></>)}
                    {note.chemistry.molecularWeight && (<><dt className="text-ash-500">Mol. Weight</dt><dd className="text-ink">{note.chemistry.molecularWeight}</dd></>)}
                    {note.chemistry.boilingPoint && (<><dt className="text-ash-500">Boiling Point</dt><dd className="text-ink">{note.chemistry.boilingPoint}°C</dd></>)}
                  </dl>
                </PaperSurface>
              )}

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PaperSurface className="p-4">
                  <h3 className="font-display text-lg text-ink mb-3 flex items-center gap-2"><BookOpen className="w-5 h-5" style={{ color: `hsl(${hue} 60% 45%)` }} />Origins</h3>
                  <ul className="space-y-1">
                    {note.origins.map((origin, i) => (
                      <li key={i} className="text-ash-700 text-sm flex items-center gap-2"><span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: `hsl(${hue} 60% 45%)` }} />{origin}</li>
                    ))}
                  </ul>
                </PaperSurface>

                <PaperSurface className="p-4">
                  <h3 className="font-display text-lg text-ink mb-3 flex items-center gap-2"><Sparkles className="w-5 h-5" style={{ color: `hsl(${hue} 60% 45%)` }} />History</h3>
                  <p className="text-ash-700 text-sm leading-relaxed">{note.history}</p>
                </PaperSurface>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PaperSurface className="p-4">
                  <h3 className="font-display text-lg text-ink mb-3 flex items-center gap-2"><Heart className="w-5 h-5" style={{ color: `hsl(${hue} 60% 45%)` }} />Pairings</h3>
                  <div className="flex flex-wrap gap-2">
                    {note.pairings.map((p, i) => (
                      <Chip key={i} variant="accent" size="sm" className="font-mono text-[var(--text-mono-small)]" style={{ "--accent-color": `hsl(${hue} 60% 45%)` } as React.CSSProperties}>{p}</Chip>
                    ))}
                  </div>
                </PaperSurface>

                <PaperSurface className="p-4">
                  <h3 className="font-display text-lg text-ink mb-3 flex items-center gap-2"><FlaskConical className="w-5 h-5" style={{ color: `hsl(${hue} 60% 45%)` }} />Substitutes</h3>
                  <div className="flex flex-wrap gap-2">
                    {note.substitutes.map((s, i) => (
                      <Chip key={i} variant="default" size="sm" className="font-mono text-[var(--text-mono-small)]">{s}</Chip>
                    ))}
                  </div>
                </PaperSurface>
              </div>

              {noteFragrances.length > 0 && (
                <PaperSurface className="p-4">
                  <h3 className="font-display text-lg text-ink mb-4 flex items-center gap-2"><Wine className="w-5 h-5" style={{ color: `hsl(${hue} 60% 45%)` }} />Fragrances Featuring This Note</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {noteFragrances.map((f, _i) => (
                      <Link key={f.id} to={`/fragrance/${f.slug}`} className="p-3 bg-ash-50/50 rounded-xl hover:bg-ash-100 transition-colors group">
                        <img src={f.images.bottle} alt="" className="w-full h-24 rounded-lg object-cover mb-2" />
                        <p className="font-display text-sm text-ink truncate group-hover:text-gold-600">{f.name}</p>
                        <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{f.brand}</p>
                      </Link>
                    ))}
                  </div>
                </PaperSurface>
              )}

              {note.famousFragrances.length > 0 && (
                <PaperSurface className="p-4">
                  <h3 className="font-display text-lg text-ink mb-3 flex items-center gap-2"><Trophy className="w-5 h-5" style={{ color: `hsl(${hue} 60% 45%)` }} />Famous Fragrances</h3>
                  <div className="flex flex-wrap gap-2">
                    {note.famousFragrances.map((f, i) => (
                      <Chip key={i} variant="default" size="sm" className="font-mono text-[var(--text-mono-small)]">{f}</Chip>
                    ))}
                  </div>
                </PaperSurface>
              )}
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
