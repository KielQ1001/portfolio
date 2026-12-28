export default function AppPlaceholder({ appId, appName }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#1f1f1f] p-6 text-center text-zinc-200 select-none">
      <div className="max-w-xs">
        <h3 className="text-sm font-semibold">{appName || appId}</h3>
        <p className="mt-1 text-xs text-zinc-400">
          Windows 11 Portfolio application view.
        </p>
      </div>
    </div>
  )
}
