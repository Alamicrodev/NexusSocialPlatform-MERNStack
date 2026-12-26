
//a classic notification badge 
//the small red circle with a count that sits on top of an icon (like a bell or cart icon).
//Position: absolute;                  (places the object relative to the last ancester(parent) with relative value. You can manage it by giving top: bottom: left: and right: and it also changes its plane completely with respect to default plane)
//leading-none = line-height: 1


export function NavBadge({ count }: { count: number }) {
  if (count <= 0) return null

  return (
    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold leading-none text-white">
      {count > 99 ? '99+' : count}
    </span>
  )
}