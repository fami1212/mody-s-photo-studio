CREATE OR REPLACE FUNCTION public.get_public_booking_dates(
  p_start_date date,
  p_end_date date
)
RETURNS TABLE (event_date date, fully_booked boolean, booked_times text[])
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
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
      b.event_date,
      -- 09:00 through 22:00 inclusive contains 781 minute slots.
      COUNT(DISTINCT b.event_time)
        FILTER (WHERE b.event_time BETWEEN TIME '09:00' AND TIME '22:00') >= 781
        AS fully_booked,
      COALESCE(
        array_agg(to_char(b.event_time, 'HH24:MI') ORDER BY b.event_time)
          FILTER (WHERE b.event_time IS NOT NULL),
        ARRAY[]::text[]
      ) AS booked_times
    FROM public.bookings AS b
    WHERE b.event_date BETWEEN p_start_date AND p_end_date
      AND b.status IN ('new', 'confirmed')
    GROUP BY b.event_date
    ORDER BY b.event_date;
END;
$$;

REVOKE ALL ON FUNCTION public.get_public_booking_dates(date, date) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_booking_dates(date, date) TO anon, authenticated;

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
  SELECT p_event_date IS NOT NULL
    AND p_event_time IS NOT NULL
    AND NOT EXISTS (
      SELECT 1
      FROM public.bookings
      WHERE event_date = p_event_date
        AND event_time = p_event_time
        AND status IN ('new', 'confirmed')
    );
$$;

REVOKE ALL ON FUNCTION public.is_booking_slot_available(date, time without time zone) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_booking_slot_available(date, time without time zone) TO anon, authenticated;
