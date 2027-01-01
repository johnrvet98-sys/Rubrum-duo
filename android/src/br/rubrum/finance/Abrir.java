package br.rubrum.finance;

import android.app.Activity; import android.content.*; import android.content.pm.*; import android.net.Uri; import android.os.*; import java.util.*;

/** Abre o Rubrum Finance em tela cheia pelo navegador do aparelho (Trusted Web Activity), sem barra de endereço. */
public class Abrir extends Activity {
  static final String SITE = "https://rubrum-duo-production.up.railway.app/", ACT = "android.support.customtabs.action.CustomTabsService", TWA = "androidx.browser.trusted.category.TrustedWebActivities";
  static final String SVC = "android.support.customtabs.ICustomTabsService", CB = "android.support.customtabs.ICustomTabsCallback";
  boolean opened, bound; final Handler main = new Handler(Looper.getMainLooper());
  final Runnable late = new Runnable() { public void run() { open(pkg, null, false); } };
  String pkg;

  /** Retorno de chamada que o navegador exige para criar a sessão; não usamos os avisos. */
  final Binder callback = new Binder() {
    { attachInterface(null, CB); }
    @Override protected boolean onTransact(int code, Parcel in, Parcel out, int flags) throws RemoteException {
      if (code < FIRST_CALL_TRANSACTION || code > LAST_CALL_TRANSACTION) return super.onTransact(code, in, out, flags);
      in.enforceInterface(CB); if (out != null) { out.writeNoException(); out.writeInt(0); } return true;
    }
  };
  final ServiceConnection link = new ServiceConnection() {
    public void onServiceConnected(ComponentName n, IBinder b) {
      boolean ok = false; Parcel in = Parcel.obtain(), out = Parcel.obtain();
      try { in.writeInterfaceToken(SVC); in.writeStrongBinder(callback); b.transact(IBinder.FIRST_CALL_TRANSACTION + 2, in, out, 0); out.readException(); ok = out.readInt() != 0; } catch (Exception e) { /* segue sem sessão */ } finally { in.recycle(); out.recycle(); }
      open(pkg, ok ? callback : null, ok);
    }
    public void onServiceDisconnected(ComponentName n) { }
  };

  @Override protected void onCreate(Bundle s) {
    super.onCreate(s);
    if (s != null && s.getBoolean("aberto")) { finish(); return; }
    PackageManager pm = getPackageManager(); String first = "", tab = null, web = null;
    Intent probe = new Intent(Intent.ACTION_VIEW, Uri.parse("https://example.com")).addCategory(Intent.CATEGORY_BROWSABLE);
    ResolveInfo def = pm.resolveActivity(probe, PackageManager.MATCH_DEFAULT_ONLY); if (def != null && def.activityInfo != null) first = def.activityInfo.packageName;
    for (ResolveInfo r : pm.queryIntentActivities(probe, PackageManager.MATCH_ALL)) if (!r.activityInfo.packageName.equals(getPackageName()) && (web == null || r.activityInfo.packageName.equals(first))) web = r.activityInfo.packageName;
    for (ResolveInfo r : pm.queryIntentServices(new Intent(ACT), PackageManager.GET_RESOLVED_FILTER)) {
      String p = r.serviceInfo.packageName; boolean full = r.filter != null && r.filter.hasCategory(TWA);
      if (full && (pkg == null || p.equals(first) || (p.equals("com.android.chrome") && !pkg.equals(first)))) pkg = p; else if (tab == null || p.equals(first)) tab = p;
    }
    if (pkg != null) {
      try { bound = bindService(new Intent(ACT).setPackage(pkg), link, Context.BIND_AUTO_CREATE | Context.BIND_WAIVE_PRIORITY); } catch (SecurityException e) { bound = false; }
      if (bound) { main.postDelayed(late, 5000); return; }
    }
    if (pkg == null) pkg = tab != null ? tab : web;
    open(pkg, null, false);
  }

  void open(String p, IBinder session, boolean full) {
    if (opened || isFinishing()) return; opened = true; main.removeCallbacks(late);
    Uri u = getIntent().getData(); if (u == null || !Uri.parse(SITE).getHost().equals(u.getHost())) u = Uri.parse(SITE);
    Intent i = new Intent(Intent.ACTION_VIEW, u); Bundle x = new Bundle();
    x.putBinder("android.support.customtabs.extra.SESSION", session); i.putExtras(x);
    i.putExtra("android.support.customtabs.extra.TOOLBAR_COLOR", 0xFF050505); i.putExtra("androidx.browser.customtabs.extra.NAVIGATION_BAR_COLOR", 0xFF050505);
    i.putExtra("android.support.customtabs.extra.TITLE_VISIBILITY", 1);
    if (full) i.putExtra("android.support.customtabs.extra.LAUNCH_AS_TRUSTED_WEB_ACTIVITY", true);
    if (p == null) { nothing(); return; } i.setPackage(p); // sempre com navegador definido: sem isso, o link voltaria para este app
    try { startActivity(i); } catch (ActivityNotFoundException e) { nothing(); }
  }
  void nothing() { android.widget.Toast.makeText(this, "Instale ou ative o Google Chrome para abrir o Rubrum Finance.", android.widget.Toast.LENGTH_LONG).show(); finish(); }

  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); }
  @Override protected void onRestart() { super.onRestart(); if (opened) finish(); } // voltou do navegador: fecha
  @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); b.putBoolean("aberto", opened); }
  @Override protected void onDestroy() { main.removeCallbacks(late); if (bound) { bound = false; try { unbindService(link); } catch (IllegalArgumentException e) { /* já solto */ } } super.onDestroy(); }
}
