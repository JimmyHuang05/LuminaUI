using System;
using System.Diagnostics;
using System.IO;
using System.Reflection;
using System.Windows.Forms;

[assembly: AssemblyTitle("LuminaUI Lite")]
[assembly: AssemblyDescription("LuminaUI desktop launcher")]
[assembly: AssemblyProduct("LuminaUI Lite")]
[assembly: AssemblyVersion("1.0.0.0")]

internal static class Launcher
{
    [STAThread]
    private static int Main(string[] args)
    {
        string root = AppDomain.CurrentDomain.BaseDirectory;
        string launcher = Path.Combine(root, ".runtime", "electron", "electron.exe");
        bool check = args.Length == 1 && args[0] == "--check";
        try
        {
            if (!File.Exists(launcher) || !File.Exists(Path.Combine(root, "desktop", "entry.cjs")))
                throw new FileNotFoundException("The desktop runtime is missing. Run desktop/Build-Desktop.ps1 to rebuild it.");
            if (check) return 0;
            var start = new ProcessStartInfo(launcher);
            start.WorkingDirectory = root;
            start.Arguments = "\"" + Path.Combine(root, "desktop") + "\"";
            start.UseShellExecute = false;
            start.EnvironmentVariables.Remove("ELECTRON_RUN_AS_NODE");
            using (Process process = Process.Start(start)) { }
            return 0;
        }
        catch (Exception error)
        {
            if (!check) MessageBox.Show(error.Message, "LuminaUI Lite 启动失败", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
