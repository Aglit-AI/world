using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("Aglit World")]
[assembly: System.Reflection.AssemblyCompany("Aglit Labs")]
[assembly: System.Reflection.AssemblyVersion("1.0.0.0")]

sealed class World : Form
{
    const string Game = "https://world.aglit.ai/";
    readonly WebView2 view = new WebView2 { Dock = DockStyle.Fill };
    readonly Button retry = new Button {
        Text = "Unable to load Aglit World. Check your connection and retry.",
        Dock = DockStyle.Fill, BackColor = Color.MidnightBlue, ForeColor = Color.White
    };

    [STAThread]
    static void Main()
    {
        Application.EnableVisualStyles();
        Application.Run(new World());
    }

    World()
    {
        Text = "Aglit World";
        Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        MinimumSize = new Size(640, 480);
        WindowState = FormWindowState.Maximized;
        BackColor = view.DefaultBackgroundColor = Color.FromArgb(10, 23, 42);
        Controls.Add(view);
        Controls.Add(retry);
        retry.Visible = false;
        retry.Click += delegate { retry.Visible = false; view.CoreWebView2.Navigate(Game); };
        Shown += async delegate {
            try {
                var folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "Aglit Labs", "World", "WebView2");
                var env = await CoreWebView2Environment.CreateAsync(null, folder);
                if (IsDisposed) return;
                await view.EnsureCoreWebView2Async(env);
                var web = view.CoreWebView2;
                web.Settings.AreDevToolsEnabled = false;
                web.Settings.AreDefaultContextMenusEnabled = false;
                web.Settings.IsStatusBarEnabled = false;
                web.PermissionRequested += (s, e) => e.State = CoreWebView2PermissionState.Deny;
                web.DownloadStarting += (s, e) => e.Cancel = true;
                web.NavigationStarting += (s, e) => {
                    Uri url;
                    if (Uri.TryCreate(e.Uri, UriKind.Absolute, out url) && url.Scheme == "https"
                        && url.IsDefaultPort && url.Host == "world.aglit.ai") return;
                    e.Cancel = true;
                    if (e.IsUserInitiated || (url != null && url.Host == "console.aglit.ai")) External(url);
                };
                web.NewWindowRequested += (s, e) => {
                    e.Handled = true;
                    Uri url;
                    if (e.IsUserInitiated && Uri.TryCreate(e.Uri, UriKind.Absolute, out url)) External(url);
                };
                web.NavigationCompleted += (s, e) => {
                    if (!e.IsSuccess && e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled) {
                        retry.Visible = true;
                        retry.BringToFront();
                    }
                };
                web.Navigate(Game);
            } catch (Exception) {
                if (IsDisposed) return;
                MessageBox.Show(this, "World could not start. Install or repair Microsoft Edge WebView2 and try again.", Text);
                Close();
            }
        };
    }

    void External(Uri url)
    {
        if (url == null || (url.Scheme != "https" && url.Scheme != "mailto") || url.UserInfo.Length != 0) return;
        string target = url.AbsoluteUri;
        if (url.Host == "console.aglit.ai") {
            if (MessageBox.Show(this, "Open World in your browser? Choose Sign in there. The app keeps its own guest save.",
                Text, MessageBoxButtons.OKCancel) != DialogResult.OK) return;
            target = Game;
        }
        try { Process.Start(new ProcessStartInfo(target) { UseShellExecute = true }); }
        catch (System.ComponentModel.Win32Exception) { MessageBox.Show(this, "No application could open this link.", Text); }
    }
}
