import sys
import os
import threading
import customtkinter as ctk
import pystray
from PIL import Image, ImageDraw

# Set appearance and theme to match premium web visuals
ctk.set_appearance_mode("dark")
ctk.set_default_color_theme("green")

class App(ctk.CTk):
    def __init__(self):
        super().__init__()
        
        self.title("Tracker Extension")
        self.geometry("380x240")
        self.resizable(False, False)
        
        # Track start/stop state
        self.is_running = False
        self.tray_icon = None
        
        # Center window on screen
        self.center_window()
        
        # Create UI widgets
        self.create_widgets()
        
        # Handle close window button (X)
        self.protocol("WM_DELETE_WINDOW", self.on_exit)

    def center_window(self):
        self.update_idletasks()
        width = self.winfo_width()
        height = self.winfo_height()
        x = (self.winfo_screenwidth() // 2) - (width // 2)
        y = (self.winfo_screenheight() // 2) - (height // 2)
        self.geometry(f"+{x}+{y}")

    def create_widgets(self):
        # Header Label
        self.header_label = ctk.CTkLabel(
            self, 
            text="TRACKER EXTENSION", 
            font=ctk.CTkFont(family="Segoe UI", size=20, weight="bold"),
            text_color="#4be277"
        )
        self.header_label.pack(pady=(30, 10))
        
        # Status Label
        self.status_label = ctk.CTkLabel(
            self, 
            text="Status: Stopped", 
            font=ctk.CTkFont(family="Segoe UI", size=14),
            text_color="#bccbb9"
        )
        self.status_label.pack(pady=(0, 25))
        
        # Buttons Container
        self.btn_frame = ctk.CTkFrame(self, fg_color="transparent")
        self.btn_frame.pack(pady=10)
        
        # Start/Stop Button
        self.start_btn = ctk.CTkButton(
            self.btn_frame, 
            text="Start", 
            width=130,
            height=36,
            font=ctk.CTkFont(family="Segoe UI", size=14, weight="bold"),
            command=self.toggle_tracker
        )
        self.start_btn.grid(row=0, column=0, padx=10)
        
        # Hide Button
        self.hide_btn = ctk.CTkButton(
            self.btn_frame, 
            text="Hide to Tray", 
            width=130,
            height=36,
            fg_color="#1f2937",
            hover_color="#374151",
            text_color="#dce1fb",
            font=ctk.CTkFont(family="Segoe UI", size=14, weight="bold"),
            command=self.hide_to_tray
        )
        self.hide_btn.grid(row=0, column=1, padx=10)

    def toggle_tracker(self):
        if not self.is_running:
            self.is_running = True
            self.start_btn.configure(text="Stop", fg_color="#ef4444", hover_color="#dc2626")
            self.status_label.configure(text="Status: Tracking...", text_color="#10b981")
        else:
            self.is_running = False
            self.start_btn.configure(text="Start", fg_color=["#22c55e", "#16a34a"], hover_color=["#16a34a", "#15803d"])
            self.status_label.configure(text="Status: Stopped", text_color="#bccbb9")

    def create_tray_image(self):
        # Create a simple icon image for the system tray (a green circle with a ring)
        width = 64
        height = 64
        image = Image.new('RGBA', (width, height), (0, 0, 0, 0))
        dc = ImageDraw.Draw(image)
        dc.ellipse([8, 8, 56, 56], fill=(75, 226, 119), outline=(12, 19, 36), width=4)
        return image

    def hide_to_tray(self):
        self.withdraw()
        
        # Create system tray icon
        self.tray_icon = pystray.Icon(
            "TrackerExtension", 
            self.create_tray_image(), 
            "Tracker Extension", 
            menu=pystray.Menu(
                pystray.Menu.MENU_HEADER,
                pystray.MenuItem("Show Tracker", self.show_from_tray),
                pystray.MenuItem("Exit", self.exit_from_tray)
            )
        )
        
        # Run tray icon in a separate thread so it doesn't block the main event loop
        threading.Thread(target=self.tray_icon.run, daemon=True).start()

    def show_from_tray(self, icon=None, item=None):
        if self.tray_icon:
            self.tray_icon.stop()
            self.tray_icon = None
        self.after(0, self.deiconify)
        self.after(0, self.focus_force)

    def exit_from_tray(self, icon=None, item=None):
        if self.tray_icon:
            self.tray_icon.stop()
        self.after(0, self.destroy)
        sys.exit(0)

    def on_exit(self):
        self.exit_from_tray()

if __name__ == "__main__":
    app = App()
    app.mainloop()
