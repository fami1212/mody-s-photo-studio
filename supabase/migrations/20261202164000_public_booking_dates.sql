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
      bool_or(b.event_time IS NULL) AS fully_booked,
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
