CREATE TABLE public.booking_unavailable_dates (
  event_date date PRIMARY KEY,
  note text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT booking_unavailable_dates_note_length CHECK (note IS NULL OR char_length(note) <= 160)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.booking_unavailable_dates TO authenticated;
GRANT ALL ON TABLE public.booking_unavailable_dates TO service_role;
ALTER TABLE public.booking_unavailable_dates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins manage booking unavailable dates"
  ON public.booking_unavailable_dates
  FOR ALL
  TO authenticated
  USING (private.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'admin'::public.app_role));

CREATE OR REPLACE FUNCTION public.is_booking_slot_available(
  p_event_date date,
  p_event_time time without time zone
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT NOT EXISTS (
    SELECT 1
    FROM public.bookings
    WHERE event_date = p_event_date
      AND (event_time = p_event_time OR event_time IS NULL)
      AND status IN ('new', 'confirmed')
  ) AND NOT EXISTS (
    SELECT 1
    FROM public.booking_unavailable_dates
    WHERE event_date = p_event_date
  );
$$;

CREATE OR REPLACE FUNCTION public.get_public_booking_dates(
  p_start_date date,
  p_end_date date
)
RETURNS TABLE(event_date date, fully_booked boolean, booked_times text[])
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF p_start_date IS NULL
    OR p_end_date IS NULL
    OR p_end_date < p_start_date
    OR p_end_date > p_start_date + 62
  THEN
    RAISE EXCEPTION 'Invalid booking date range' USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
    SELECT
      days.day::date AS event_date,
      (COALESCE(bool_or(b.event_time IS NULL), false) OR bool_or(u.event_date IS NOT NULL)) AS fully_booked,
      COALESCE(
        array_agg(to_char(b.event_time, 'HH24:MI') ORDER BY b.event_time)
          FILTER (WHERE b.event_time IS NOT NULL),
        ARRAY[]::text[]
      ) AS booked_times
    FROM generate_series(p_start_date::timestamp, p_end_date::timestamp, interval '1 day') AS days(day)
    LEFT JOIN public.bookings AS b
      ON b.event_date = days.day::date
      AND b.status IN ('new', 'confirmed')
    LEFT JOIN public.booking_unavailable_dates AS u
      ON u.event_date = days.day::date
    GROUP BY days.day, u.event_date
    ORDER BY days.day;
END;
$function$;