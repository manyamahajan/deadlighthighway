function yf() {
  let e = (0, h.useRef)(null),
    t = (0, h.useRef)(null),
    [n, r] = (0, h.useState)(vf),
    [i, a] = (0, h.useState)(() => hf());
  (0, h.useEffect)(() => {
    let n = e.current;
    if (!n) return;
    let i = new _f(n, (e) => {
      (r(e), e.phase === `gameover` && a(hf()));
    });
    return (
      (t.current = i),
      () => {
        (i.dispose(), (t.current = null));
      }
    );
  }, []);
  let o = (0, h.useCallback)(() => {
      t.current?.startNewRun();
    }, []),
    s = (0, h.useCallback)(() => {
      t.current?.pauseGame();
    }, []),
    c = (0, h.useCallback)(() => {
      t.current?.resumeGame();
    }, []),
    l = (0, h.useCallback)(() => {
      t.current?.toggleMute();
    }, []),
    u = (0, h.useCallback)((e, n) => {
      t.current?.triggerMobileAction(e, n);
    }, []),
    dq = (0, h.useCallback)((e) => {
      t.current?.setQuality(e);
    }, []),
    db = (0, h.useCallback)((e) => {
      t.current?.buyItem(e);
    }, []),
    dc = (0, h.useCallback)(() => {
      t.current?.closeShop();
    }, []);
  return (0, M.jsxs)(`main`, {
    className: `relative w-screen h-screen overflow-hidden bg-[#0b0f19]`,
    children: [
      (0, M.jsx)(`div`, {
        ref: e,
        className: `absolute inset-0 w-full h-full ${n.phase === `playing` ? `cursor-none` : `cursor-default`}`,
      }),
      n.webglUnavailable &&
        (0, M.jsx)(`div`, {
          className: `absolute inset-0 z-40 flex items-center justify-center bg-[#0b0f19] p-6`,
          children: (0, M.jsxs)(`div`, {
            className: `max-w-md rounded-xl bg-[#111827] border border-white/15 p-6 text-center`,
            children: [
              (0, M.jsx)(`h1`, {
                className: `font-display font-bold text-2xl text-white mb-2`,
                children: `3D Graphics Unavailable`,
              }),
              (0, M.jsx)(`p`, {
                className: `text-sm text-slate-300`,
                children: `Deadlight Highway requires WebGL2 to render the 3D highway and storm effects. Please enable hardware acceleration or use a WebGL-capable browser.`,
              }),
            ],
          }),
        }),
      !n.webglUnavailable &&
        n.phase === `title` &&
        (0, M.jsx)(F, {
          bestStats: i,
          muted: n.muted,
          onStart: o,
          onToggleMute: l,
          quality: n.quality,
          onQuality: dq,
        }),
      !n.webglUnavailable &&
        n.phase === `shop` &&
        (0, M.jsx)(DL_Shop, { hud: n, onBuy: db, onClose: dc }),
      !n.webglUnavailable &&
        (n.phase === `playing` || n.phase === `paused`) &&
        (0, M.jsx)(N, {
          hud: n,
          onPause: s,
          onToggleMute: l,
          onMobileAction: u,
        }),
      !n.webglUnavailable &&
        (n.phase === `paused` || n.phase === `gameover`) &&
        (0, M.jsx)(P, { hud: n, onResume: c, onRestart: o, onToggleMute: l, onQuality: dq }),
    ],
  });
}
(0, j.createRoot)(document.getElementById(`root`)).render((0, M.jsx)(yf, {}));
