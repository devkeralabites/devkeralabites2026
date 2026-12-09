export function AnnouncementBar() {
  return (
    <div className="flex min-h-[35px] items-center justify-center gap-0 bg-green px-[5%] py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white md:gap-20">
      <span>Mom’s recipe. Loved worldwide.</span>
      <span className="hidden md:inline">
        The Friends’ Food Company · Kerala, India
      </span>
    </div>
  );
}

