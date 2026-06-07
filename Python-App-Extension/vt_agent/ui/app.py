import sys

import customtkinter as ctk

from vt_agent.core.controller import AgentController
from vt_agent.ui import theme
from vt_agent.ui.tray import TrayController


class AgentWindow(ctk.CTk):
    def __init__(self, agent: AgentController) -> None:
        super().__init__()
        self._agent = agent
        self._tray = TrayController(agent, on_show=self._show_from_tray, on_quit=self.shutdown)
        self._signed_in = False

        self.title(theme.WINDOW_TITLE)
        self.geometry(theme.WINDOW_SIZE)
        self.resizable(False, False)

        agent.add_status_listener(self._update_status)
        self._center()
        self._build()
        self.protocol("WM_DELETE_WINDOW", self._hide_to_tray)

    def _center(self) -> None:
        self.update_idletasks()
        x = (self.winfo_screenwidth() // 2) - (self.winfo_width() // 2)
        y = (self.winfo_screenheight() // 2) - (self.winfo_height() // 2)
        self.geometry(f"+{x}+{y}")

    def _build(self) -> None:
        ctk.CTkLabel(
            self,
            text=theme.HEADER_TEXT,
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=20, weight="bold"),
            text_color=theme.ACCENT,
        ).pack(pady=(28, 8))

        self._status_label = ctk.CTkLabel(
            self,
            text=f"Status: {self._agent.status}",
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=14),
            text_color=theme.TEXT_MUTED,
        )
        self._status_label.pack(pady=(0, 8))

        ctk.CTkLabel(
            self,
            text=theme.HINT_TEXT,
            font=ctk.CTkFont(family=theme.FONT_FAMILY, size=12),
            text_color=theme.TEXT_SUBTLE,
            wraplength=360,
        ).pack(pady=(0, 18))

        buttons = ctk.CTkFrame(self, fg_color="transparent")
        buttons.pack(pady=8)

        self._sign_in_btn = ctk.CTkButton(
            buttons,
            text="Sign in",
            width=120,
            height=36,
            command=self._agent.open_sign_in,
        )
        self._sign_in_btn.grid(row=0, column=0, padx=8)

        ctk.CTkButton(
            buttons,
            text="Open app",
            width=120,
            height=36,
            fg_color=theme.BTN_SECONDARY_BG,
            hover_color=theme.BTN_SECONDARY_HOVER,
            command=self._agent.open_web_app,
        ).grid(row=0, column=1, padx=8)

        ctk.CTkButton(
            buttons,
            text="Hide to tray",
            width=120,
            height=36,
            fg_color=theme.BTN_SECONDARY_BG,
            hover_color=theme.BTN_SECONDARY_HOVER,
            command=self._hide_to_tray,
        ).grid(row=1, column=0, columnspan=2, pady=(12, 0))

        if self._agent.api.is_authenticated:
            self._mark_signed_in()

    def _mark_signed_in(self) -> None:
        self._signed_in = True
        self._sign_in_btn.configure(text="Re-link account")

    def _update_status(self, text: str) -> None:
        if text != "Not signed in":
            self.after(0, self._mark_signed_in)
        self.after(0, lambda: self._status_label.configure(text=f"Status: {text}"))

    def _hide_to_tray(self) -> None:
        self.withdraw()
        self._tray.show()

    def _show_from_tray(self) -> None:
        self.after(0, self.deiconify)
        self.after(0, self.focus_force)

    def shutdown(self) -> None:
        self._tray.hide()
        self._agent.stop()
        self.destroy()
        sys.exit(0)


def run_ui(agent: AgentController, *, prompt_sign_in: bool = True) -> None:
    ctk.set_appearance_mode("dark")
    ctk.set_default_color_theme("green")

    window = AgentWindow(agent)
    agent.start()

    if prompt_sign_in and not agent.api.is_authenticated:
        window.after(500, agent.open_sign_in)

    window.mainloop()
