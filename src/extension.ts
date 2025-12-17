import GLib from 'gi://GLib'
import Meta from 'gi://Meta'
import {
    Extension,
    ExtensionMetadata,
} from 'resource:///org/gnome/shell/extensions/extension.js'
import * as Main from 'resource:///org/gnome/shell/ui/main.js'

export default class GnomeShellWindowManager extends Extension {
    private handler: number

    constructor(metadata: ExtensionMetadata) {
        super(metadata)
        this.handler = 0
    }

    public enable(): void {
        this.handler = global.display.connect('window-created', (_, window) => {
            try {
                this.onWindowCreated(window)
            } catch (error: any) {
                Main.notifyError('GSWM Error', error.message)
            }
        })
    }

    public disable(): void {
        if (this.handler) {
            global.display.disconnect(this.handler)

            this.handler = 0
        }
    }

    private onWindowCreated(window: Meta.Window): void {
        if (!window || !window.minimized) return

        GLib.timeout_add(GLib.PRIORITY_DEFAULT, 100, () => {
            this.windowedMode(window)

            this.resizeWindow(window)

            return GLib.SOURCE_REMOVE
        })
    }

    private windowedMode(window: Meta.Window): void {
        if (window.get_maximized() === Meta.MaximizeFlags.BOTH) {
            window.unmaximize(Meta.MaximizeFlags.BOTH)
            window.unmaximize(Meta.MaximizeFlags.HORIZONTAL)
            window.unmaximize(Meta.MaximizeFlags.VERTICAL)
        }
    }

    private resizeWindow(window: Meta.Window): void {
        const margin = 5

        const panelHeight = 40

        const newX = margin

        const newY = margin + panelHeight

        const newWidth = 1366 - 2 * margin

        const newHeight = 768 - (2 * margin - panelHeight)

        window.move_resize_frame(true, newX, newY, newWidth, newHeight)
    }
}
