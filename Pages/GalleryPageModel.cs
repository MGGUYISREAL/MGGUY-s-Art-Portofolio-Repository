using Microsoft.AspNetCore.Mvc.RazorPages;

namespace MGGUY_Art_Portofolio.Pages;

public class GalleryPageModel : PageModel
{
    private static readonly HashSet<string> MediaExtensions = new(StringComparer.OrdinalIgnoreCase)
    {
        ".bmp", ".gif", ".jpeg", ".jpg", ".mp4", ".ogg", ".png", ".webm", ".webp"
    };

    private static readonly IReadOnlyDictionary<string, GalleryContent> Galleries =
        new Dictionary<string, GalleryContent>(StringComparer.OrdinalIgnoreCase)
        {
            ["rendered"] = new("Rendered Arts", "Arts/Rendered", "Arts/Rendered/Untitled14_20250930172104.png", Array.Empty<string>()),
            ["concept"] = new("Concept Arts", "Arts/Concept", "Arts/Concept/Untitled172 (2).jpg", Array.Empty<string>()),
            ["3d"] = new("3D Arts", "Arts/3d", "Arts/3d/6j3jx46x4f0g1.png", Array.Empty<string>())
        };

    private readonly IWebHostEnvironment environment;

    public GalleryPageModel(IWebHostEnvironment environment)
    {
        this.environment = environment;
    }

    public string GalleryTitle { get; private set; } = "Gallery";
    public string HeaderImage { get; private set; } = string.Empty;
    public IReadOnlyList<string> Images { get; private set; } = Array.Empty<string>();

    public void Configure(string galleryKey)
    {
        if (!Galleries.TryGetValue(galleryKey, out var gallery))
        {
            throw new InvalidOperationException($"Unknown gallery: {galleryKey}");
        }

        GalleryTitle = gallery.Title;
        HeaderImage = gallery.HeaderImage;

        var physicalFolder = Path.Combine(environment.WebRootPath, "Assets", gallery.Folder.Replace('/', Path.DirectorySeparatorChar));
        if (Directory.Exists(physicalFolder))
        {
            Images = Directory.EnumerateFiles(physicalFolder)
                .Where(file => MediaExtensions.Contains(Path.GetExtension(file)))
                .OrderByDescending(Path.GetFileName, StringComparer.OrdinalIgnoreCase)
                .Select(file => $"{gallery.Folder}/{Path.GetFileName(file)}")
                .ToArray();
        }
        else
        {
            Images = gallery.FallbackImages;
        }
    }

    private sealed record GalleryContent(string Title, string Folder, string HeaderImage, IReadOnlyList<string> FallbackImages);
}
