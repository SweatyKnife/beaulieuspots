CREATE TABLE public.locations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, category text NOT NULL CHECK (category IN ('poop','coffee','vending','chill','charging','water','food')), building text NOT NULL DEFAULT '', floor text NOT NULL DEFAULT '', description text NOT NULL DEFAULT '', lat float8 NOT NULL CHECK (lat BETWEEN -90 AND 90), lng float8 NOT NULL CHECK (lng BETWEEN -180 AND 180), toilet_paper boolean, tampons boolean, rating float8 DEFAULT 0, upvotes int NOT NULL DEFAULT 0, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.locations TO anon, authenticated;
GRANT INSERT (name,category,building,floor,description,lat,lng,toilet_paper,tampons) ON public.locations TO anon, authenticated;
GRANT ALL ON public.locations TO service_role;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
CREATE POLICY locations_read ON public.locations FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY locations_insert ON public.locations FOR INSERT TO anon, authenticated WITH CHECK (upvotes=0 AND rating=0);
CREATE TABLE public.paper_reports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), location_id uuid NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE, status boolean NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.paper_reports TO anon, authenticated;
GRANT INSERT (location_id,status) ON public.paper_reports TO anon, authenticated;
GRANT ALL ON public.paper_reports TO service_role;
ALTER TABLE public.paper_reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY paper_reports_read ON public.paper_reports FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY paper_reports_insert ON public.paper_reports FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE INDEX paper_reports_location_created_idx ON public.paper_reports(location_id,created_at DESC);
CREATE TABLE public.votes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), location_id uuid NOT NULL REFERENCES public.locations(id) ON DELETE CASCADE, voter_key uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), UNIQUE(location_id,voter_key));
GRANT SELECT ON public.votes TO anon, authenticated;
GRANT INSERT (location_id,voter_key) ON public.votes TO anon, authenticated;
GRANT ALL ON public.votes TO service_role;
ALTER TABLE public.votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY votes_read ON public.votes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY votes_insert ON public.votes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE INDEX votes_voter_location_idx ON public.votes(voter_key,location_id);
CREATE FUNCTION public.update_spot_upvotes() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN IF TG_OP='INSERT' THEN UPDATE public.locations SET upvotes=upvotes+1 WHERE id=NEW.location_id; RETURN NEW; ELSE UPDATE public.locations SET upvotes=greatest(0,upvotes-1) WHERE id=OLD.location_id; RETURN OLD; END IF; END $$;
REVOKE ALL ON FUNCTION public.update_spot_upvotes() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER votes_count AFTER INSERT OR DELETE ON public.votes FOR EACH ROW EXECUTE FUNCTION public.update_spot_upvotes();
CREATE FUNCTION public.latest_paper_reports() RETURNS TABLE(location_id uuid,status boolean,created_at timestamptz) LANGUAGE sql STABLE SET search_path='' AS $$ SELECT DISTINCT ON (r.location_id) r.location_id,r.status,r.created_at FROM public.paper_reports r ORDER BY r.location_id,r.created_at DESC,r.id DESC $$;
REVOKE ALL ON FUNCTION public.latest_paper_reports() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.latest_paper_reports() TO anon, authenticated, service_role;
ALTER PUBLICATION supabase_realtime ADD TABLE public.locations, public.paper_reports;
INSERT INTO public.locations(name,category,description,building,floor,lat,lng,rating) VALUES
('BU Sciences Basement Throne','poop','Nobody goes downstairs. Pristine, silent, and the hand dryer actually works.','BU Sciences','-1',48.1164,-1.6392,4.8),
('ISTIC Hideaway','poop','Coders are too busy debugging to poop. Privacy guaranteed.','Bât. 12D (ISTIC)','2',48.1153,-1.6402,4.5),
('Physics Wing Loo','poop','Obeys the laws of thermodynamics: always slightly too cold.','Bât. 11A','1',48.1146,-1.6372,4.0),
('Espresso of Last Resort','coffee','Tastes like regret, works like a defibrillator. Queue peaks at 7:55.','Bât. 2A','RDC',48.1170,-1.6368,3.4),
('The Good Machine','coffee','Real milk, decent beans. Guard this knowledge with your life.','Bât. 12D (ISTIC)','RDC',48.1150,-1.6398,4.7),
('Snack Tower 3000','vending','Eats coins 30% of the time. Hit the left side gently.','Bât. 10B','RDC',48.1160,-1.6360,3.1),
('Exam Season Crisps','vending','The only thing open at the BU during révisions.','BU Sciences','RDC',48.1166,-1.6386,4.0),
('Lawn by the Pond','chill','Sun, ducks and existential thoughts between TDs.','Outdoors','—',48.1140,-1.6385,4.9),
('Diapason Lounge','chill','Comfy seats, concerts sometimes, naps always.','Le Diapason','RDC',48.1175,-1.6380,4.6),
('BU Window Power Row','charging','12 sockets, only 3 work. Arrive early or bring a multiplug.','BU Sciences','1',48.1162,-1.6380,3.8),
('Amphi Back Row Outlets','charging','Sit in the back. Strategic and charged.','Bât. 2A','RDC',48.1168,-1.6373,4.1),
('The Ice Cold One','water','Coldest water on campus, bottle-filler included.','SIUAPS Gym','RDC',48.1180,-1.6405,4.8),
('Lukewarm Lisa','water','Pressure is weak, but she tries her best.','Bât. 14B','1',48.1147,-1.6355,2.9),
('Resto U Le Métronome','food','Menu à 3,30 €. Mystery Monday is a gamble; frites are a safe bet.','Resto U','RDC',48.1178,-1.6365,3.7),
('Food Truck Corner','food','Galette-saucisse diplomacy. Cash and card.','Outdoors','—',48.1156,-1.6415,4.9);