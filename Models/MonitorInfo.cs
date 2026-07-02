namespace monitoring_cloud.Models;

public class MonitorInfo
{
    public string Status { get; set; } = "";
    public int Cpu { get; set; }
    public int Memory { get; set; }
    public DateTime Date { get; set; }
}