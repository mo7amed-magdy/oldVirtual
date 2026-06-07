# Reads the focused browser address bar URL via UI Automation (Chrome / Edge / Firefox on Windows).
$ErrorActionPreference = "SilentlyContinue"

function Write-UrlIfValid([string]$Value) {
    if ([string]::IsNullOrWhiteSpace($Value)) { return $false }
    $trimmed = $Value.Trim()
    if ($trimmed -match '^https?://[^\s]+$') {
        Write-Output $trimmed
        exit 0
    }
    return $false
}

function Try-ReadValuePattern($element) {
    try {
        $pattern = $element.GetCurrentPattern([System.Windows.Automation.ValuePattern]::Pattern)
        if ($null -eq $pattern) { return $false }
        return Write-UrlIfValid $pattern.Current.Value
    } catch {
        return $false
    }
}

Add-Type @"
using System;
using System.Runtime.InteropServices;
public class Win32 {
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
}
"@

$hwnd = [Win32]::GetForegroundWindow()
if ($hwnd -eq [IntPtr]::Zero) { exit 0 }

Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes

$root = [System.Windows.Automation.AutomationElement]::FromHandle($hwnd)
if ($null -eq $root) { exit 0 }

# 1) Address bar edits (Chrome / Edge / Firefox)
$editCond = New-Object System.Windows.Automation.PropertyCondition(
  [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
  [System.Windows.Automation.ControlType]::Edit
)
$edits = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $editCond)
foreach ($edit in $edits) {
    if (Try-ReadValuePattern $edit) { exit 0 }
}

# 2) ComboBox omnibox variants
$comboCond = New-Object System.Windows.Automation.PropertyCondition(
  [System.Windows.Automation.AutomationElement]::ControlTypeProperty,
  [System.Windows.Automation.ControlType]::ComboBox
)
$combos = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $comboCond)
foreach ($combo in $combos) {
    if (Try-ReadValuePattern $combo) { exit 0 }
}

# 3) Named / automation-id address fields
$trueCond = [System.Windows.Automation.Condition]::TrueCondition
$all = $root.FindAll([System.Windows.Automation.TreeScope]::Descendants, $trueCond)
foreach ($el in $all) {
    try {
        $name = $el.Current.Name
        $autoId = $el.Current.AutomationId
        $hint = "$name $autoId".ToLowerInvariant()
        if ($hint -notmatch 'address|url|omnibox|search') { continue }
        if (Try-ReadValuePattern $el) { exit 0 }
    } catch {}
}

exit 0
