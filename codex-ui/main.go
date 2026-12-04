// Codex UI replica — MyGo web-frontend mode, UI only.
//
// The window loads a static frontend (dist/) served by MyGo's built-in
// mygo://localhost scheme. No Go services are bound, no API or backend is
// contacted, and all data shown is static mock data in the frontend.
//
// Build the frontend first, then the binary:
//
//	bun run build:web   # copies frontend/ -> dist/
//	go build -o codex-ui .
//
// Run on a desktop with a system webview (macOS WKWebView, Linux WebKitGTK,
// Windows WebView2). This VM has no display, so `go build` succeeding is
// the verification that runs here.
package main

import (
	"embed"
	"io/fs"
	"log"

	"github.com/egoist/mygo"
)

//go:embed all:dist
var dist embed.FS

func main() {
	web, err := fs.Sub(dist, "dist")
	if err != nil {
		log.Fatal(err)
	}
	mygo.SetFrontend(web)

	mygo.App.SetName("Codex")
	mygo.App.WhenReady(func() {
		mygo.NewWindow(mygo.WindowOptions{
			Title:     "Codex",
			Width:     1440,
			Height:    900,
			MinWidth:  1024,
			MinHeight: 640,
			URL:       "/",
		})
	})
	if err := mygo.App.Run(); err != nil {
		log.Fatal(err)
	}
}
