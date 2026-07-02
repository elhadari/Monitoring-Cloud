using Microsoft.AspNetCore.Mvc;
using monitoring_cloud.Models;

namespace monitoring_cloud.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MonitorController : ControllerBase
{
    private static readonly Random random = new();

    [HttpGet]
    public IActionResult Get()
    {
        int cpu = random.Next(15, 95);
        int memory = random.Next(20, 90);

        string status;

        if (cpu >= 85 || memory >= 85)
            status = "Critical";
        else if (cpu >= 70 || memory >= 70)
            status = "Warning";
        else
            status = "Online";

        var monitor = new MonitorInfo
        {
            Status = status,
            Cpu = cpu,
            Memory = memory,
            Date = DateTime.Now
        };

        return Ok(monitor);
    }
}