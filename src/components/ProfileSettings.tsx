import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Upload, Loader2 } from "lucide-react";
import PublicPagePreview from "./PublicPagePreview";
import ThankYouPreview from "./ThankYouPreview";

const ProfileSettings = () => {
  const { profile, updateProfile, refreshProfile, user } = useAuth();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: profile?.name || "",
    description: profile?.description || "",
    ratingText: profile?.rating_text || "Rate your experience",
    backgroundColor: profile?.background_color || "#ffffff",
    textColor: profile?.text_color || "#000000",
    fontFamily: profile?.font_family || "Inter",
    starColor: profile?.star_color || "#FF6B35",
    buttonColor: profile?.button_color || "#FF6B35",
    buttonTextColor: profile?.button_text_color || "#FFFFFF",
    inputBorderColor: profile?.input_border_color || "#E5E7EB",
    inputBackgroundColor: profile?.input_background_color || "#FFFFFF",
    ratingStyle: (profile as any)?.rating_style || "stars",
    starThickness: (profile as any)?.star_thickness || "normal",
    cardShadow: (profile as any)?.card_shadow || "0 4px 6px -1px rgb(0 0 0 / 0.1)",
    cardBorderRadius: (profile as any)?.card_border_radius || "1rem",
    thankyouStyleMode: profile?.thankyou_style_mode || "default",
    thankyouBackgroundColor: profile?.thankyou_background_color || "#ffffff",
    thankyouTextColor: profile?.thankyou_text_color || "#000000",
    thankyouFontFamily: profile?.thankyou_font_family || "Inter",
    thankyouHeading: profile?.thankyou_heading || "Thank You!",
    thankyouMessage: profile?.thankyou_message || "Your review has been submitted successfully",
    thankyouAdditionalText: profile?.thankyou_additional_text || "We appreciate your feedback and will use it to improve our services",
    thankyouIconColor: profile?.thankyou_icon_color || "#10b981",
    thankyouHeadingColor: profile?.thankyou_heading_color || "",
    thankyouMessageColor: profile?.thankyou_message_color || "",
    thankyouCardBackground: profile?.thankyou_card_background || "",
    thankyouBorderColor: profile?.thankyou_border_color || "",
  });
  const [email, setEmail] = useState(user?.email || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [uploading, setUploading] = useState(false);
  const [updating, setUpdating] = useState(false);

  if (!profile || !user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      name: formData.name,
      description: formData.description,
      rating_text: formData.ratingText,
      background_color: formData.backgroundColor,
      text_color: formData.textColor,
      font_family: formData.fontFamily,
      star_color: formData.starColor,
      button_color: formData.buttonColor,
      button_text_color: formData.buttonTextColor,
      input_border_color: formData.inputBorderColor,
      input_background_color: formData.inputBackgroundColor,
      rating_style: formData.ratingStyle,
      star_thickness: formData.starThickness,
      card_shadow: formData.cardShadow,
      card_border_radius: formData.cardBorderRadius,
      thankyou_style_mode: formData.thankyouStyleMode,
      thankyou_background_color: formData.thankyouBackgroundColor,
      thankyou_text_color: formData.thankyouTextColor,
      thankyou_font_family: formData.thankyouFontFamily,
      thankyou_heading: formData.thankyouHeading,
      thankyou_message: formData.thankyouMessage,
      thankyou_additional_text: formData.thankyouAdditionalText,
      thankyou_icon_color: formData.thankyouIconColor,
      thankyou_heading_color: formData.thankyouHeadingColor || null,
      thankyou_message_color: formData.thankyouMessageColor || null,
      thankyou_card_background: formData.thankyouCardBackground || null,
      thankyou_border_color: formData.thankyouBorderColor || null,
    } as any);
    toast({
      title: "Profile updated",
      description: "Your changes have been saved.",
    });
  };

  const handleEmailChange = async () => {
    if (!email || email === user.email) {
      toast({
        title: "No change",
        description: "Please enter a different email address.",
        variant: "destructive",
      });
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({ email });
      
      if (error) throw error;

      toast({
        title: "Email update initiated",
        description: "Please check both your old and new email for confirmation links.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordChange = async () => {
    if (!newPassword || newPassword.length < 6) {
      toast({
        title: "Invalid password",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: "Passwords don't match",
        description: "Please make sure both passwords match.",
        variant: "destructive",
      });
      return;
    }

    setUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setNewPassword("");
      setConfirmPassword("");
      toast({
        title: "Password updated",
        description: "Your password has been changed successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file",
        description: "Please upload an image file.",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 2MB.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      // Delete old avatar if exists
      if (profile.avatar) {
        const oldPath = profile.avatar.split('/').slice(-2).join('/');
        await supabase.storage.from('avatars').remove([oldPath]);
      }

      // Upload new avatar
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Update profile with new avatar URL
      await updateProfile({ avatar: publicUrl });
      await refreshProfile();

      toast({
        title: "Logo updated",
        description: "Your logo has been uploaded successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Profile Information */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Profile Information</CardTitle>
          <CardDescription className="text-sm">Update your public profile details</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm">Name</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="text-sm sm:text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={5}
                className="text-sm sm:text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ratingText" className="text-sm">Rating Prompt Text</Label>
              <Input
                id="ratingText"
                value={formData.ratingText}
                onChange={(e) => setFormData({ ...formData, ratingText: e.target.value })}
                placeholder="Rate your experience"
                className="text-sm sm:text-base"
              />
              <p className="text-xs text-muted-foreground">
                This text appears above the star rating on your public review page
              </p>
            </div>
            <Button type="submit" className="w-full sm:w-auto">Save Changes</Button>
          </form>
        </CardContent>
      </Card>

      {/* Logo Upload */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Logo</CardTitle>
          <CardDescription className="text-sm">Upload your logo to display on your public review page</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="space-y-4">
            {profile.avatar && (
              <div className="flex justify-center sm:justify-start">
                <img 
                  src={profile.avatar} 
                  alt="Current logo" 
                  className="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-2 border-border"
                />
              </div>
            )}
            <div>
              <Label htmlFor="logo-upload" className="cursor-pointer">
                <div className="flex items-center justify-center w-full sm:w-auto gap-2 px-4 py-2 border-2 border-dashed border-border rounded-lg hover:border-primary transition-colors">
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      <span className="text-sm">Upload Logo</span>
                    </>
                  )}
                </div>
              </Label>
              <Input
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                disabled={uploading}
                className="hidden"
              />
              <p className="text-xs text-muted-foreground mt-2">
                Recommended: Square image, max 2MB (JPG, PNG, WEBP)
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Public Page Styling */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Public Page Styling</CardTitle>
          <CardDescription className="text-sm">Customize how your public review page looks</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Controls */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="publicPageName" className="text-sm">Business Name</Label>
                <Input
                  id="publicPageName"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="text-sm sm:text-base"
                  placeholder="Your Business Name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="publicPageDescription" className="text-sm">Description</Label>
                <Textarea
                  id="publicPageDescription"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="text-sm sm:text-base"
                  placeholder="Tell visitors about your business"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="backgroundColor" className="text-sm">Background Color</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="backgroundColor"
                    type="color"
                    value={formData.backgroundColor}
                    onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                    className="w-20 h-10 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.backgroundColor}
                    onChange={(e) => setFormData({ ...formData, backgroundColor: e.target.value })}
                    placeholder="#ffffff"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="textColor" className="text-sm">Text Color</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="textColor"
                    type="color"
                    value={formData.textColor}
                    onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                    className="w-20 h-10 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.textColor}
                    onChange={(e) => setFormData({ ...formData, textColor: e.target.value })}
                    placeholder="#000000"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fontFamily" className="text-sm">Font Family</Label>
                <select
                  id="fontFamily"
                  value={formData.fontFamily}
                  onChange={(e) => setFormData({ ...formData, fontFamily: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm sm:text-base"
                >
                  <option value="Inter">Inter (Default)</option>
                  <option value="Arial">Arial</option>
                  <option value="Georgia">Georgia</option>
                  <option value="Times New Roman">Times New Roman</option>
                  <option value="Courier New">Courier New</option>
                  <option value="Verdana">Verdana</option>
                  <option value="Helvetica">Helvetica</option>
                  <option value="Comic Sans MS">Comic Sans MS</option>
                  <option value="Trebuchet MS">Trebuchet MS</option>
                  <option value="Palatino">Palatino</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ratingStyle" className="text-sm">Rating Style</Label>
                <select
                  id="ratingStyle"
                  value={formData.ratingStyle}
                  onChange={(e) => setFormData({ ...formData, ratingStyle: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm sm:text-base"
                >
                  <option value="stars">Stars ⭐</option>
                  <option value="faces">Emoji Faces 😊</option>
                </select>
                <p className="text-xs text-muted-foreground">Choose between star ratings or emoji faces</p>
              </div>

              {formData.ratingStyle === "stars" && (
                <div className="space-y-2">
                  <Label htmlFor="starThickness" className="text-sm">Star Thickness</Label>
                  <select
                    id="starThickness"
                    value={formData.starThickness}
                    onChange={(e) => setFormData({ ...formData, starThickness: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm sm:text-base"
                  >
                    <option value="thin">Thin</option>
                    <option value="normal">Normal</option>
                    <option value="thick">Thick</option>
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="cardShadow" className="text-sm">Card Shadow</Label>
                <select
                  id="cardShadow"
                  value={formData.cardShadow}
                  onChange={(e) => setFormData({ ...formData, cardShadow: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm sm:text-base"
                >
                  <option value="none">None</option>
                  <option value="0 1px 2px 0 rgb(0 0 0 / 0.05)">Small</option>
                  <option value="0 4px 6px -1px rgb(0 0 0 / 0.1)">Medium (Default)</option>
                  <option value="0 10px 15px -3px rgb(0 0 0 / 0.1)">Large</option>
                  <option value="0 20px 25px -5px rgb(0 0 0 / 0.1)">Extra Large</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cardBorderRadius" className="text-sm">Card Corner Roundness</Label>
                <select
                  id="cardBorderRadius"
                  value={formData.cardBorderRadius}
                  onChange={(e) => setFormData({ ...formData, cardBorderRadius: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm sm:text-base"
                >
                  <option value="0">None (Square)</option>
                  <option value="0.375rem">Small</option>
                  <option value="0.75rem">Medium</option>
                  <option value="1rem">Large (Default)</option>
                  <option value="1.5rem">Extra Large</option>
                  <option value="9999px">Pill</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="starColor" className="text-sm">
                  {formData.ratingStyle === "faces" ? "Emoji" : "Star"} Color
                </Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="starColor"
                    type="color"
                    value={formData.starColor}
                    onChange={(e) => setFormData({ ...formData, starColor: e.target.value })}
                    className="w-20 h-10 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.starColor}
                    onChange={(e) => setFormData({ ...formData, starColor: e.target.value })}
                    placeholder="#FF6B35"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="buttonColor" className="text-sm">Button Color</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="buttonColor"
                    type="color"
                    value={formData.buttonColor}
                    onChange={(e) => setFormData({ ...formData, buttonColor: e.target.value })}
                    className="w-20 h-10 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.buttonColor}
                    onChange={(e) => setFormData({ ...formData, buttonColor: e.target.value })}
                    placeholder="#FF6B35"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="buttonTextColor" className="text-sm">Button Text Color</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="buttonTextColor"
                    type="color"
                    value={formData.buttonTextColor}
                    onChange={(e) => setFormData({ ...formData, buttonTextColor: e.target.value })}
                    className="w-20 h-10 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.buttonTextColor}
                    onChange={(e) => setFormData({ ...formData, buttonTextColor: e.target.value })}
                    placeholder="#FFFFFF"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="inputBorderColor" className="text-sm">Input Border Color</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="inputBorderColor"
                    type="color"
                    value={formData.inputBorderColor}
                    onChange={(e) => setFormData({ ...formData, inputBorderColor: e.target.value })}
                    className="w-20 h-10 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.inputBorderColor}
                    onChange={(e) => setFormData({ ...formData, inputBorderColor: e.target.value })}
                    placeholder="#E5E7EB"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="inputBackgroundColor" className="text-sm">Input Background Color</Label>
                <div className="flex gap-2 items-center">
                  <Input
                    id="inputBackgroundColor"
                    type="color"
                    value={formData.inputBackgroundColor}
                    onChange={(e) => setFormData({ ...formData, inputBackgroundColor: e.target.value })}
                    className="w-20 h-10 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={formData.inputBackgroundColor}
                    onChange={(e) => setFormData({ ...formData, inputBackgroundColor: e.target.value })}
                    placeholder="#FFFFFF"
                    className="text-sm sm:text-base"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSubmit} className="flex-1 sm:flex-initial">
                  Save Styling
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setFormData({
                    ...formData,
                    backgroundColor: "#ffffff",
                    textColor: "#000000",
                    fontFamily: "Inter",
                    starColor: "#FF6B35",
                    buttonColor: "#FF6B35",
                    buttonTextColor: "#FFFFFF",
                    inputBorderColor: "#E5E7EB",
                    inputBackgroundColor: "#FFFFFF",
                  })}
                  className="flex-1 sm:flex-initial"
                >
                  Reset to Default
                </Button>
              </div>
            </div>

            {/* Preview */}
            <div className="hidden lg:block">
              <Label className="text-sm mb-2 block">Live Preview</Label>
              <PublicPagePreview
                name={formData.name}
                description={formData.description}
                avatar={profile.avatar}
                backgroundColor={formData.backgroundColor}
                textColor={formData.textColor}
                fontFamily={formData.fontFamily}
                starColor={formData.starColor}
                ratingStyle={formData.ratingStyle}
                cardShadow={formData.cardShadow}
                cardBorderRadius={formData.cardBorderRadius}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Thank You Page Styling */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Thank You Page Styling</CardTitle>
          <CardDescription className="text-sm">Customize how your thank you page looks</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Controls */}
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="thankyouStyleMode" className="text-sm">Style Mode</Label>
                <select
                  id="thankyouStyleMode"
                  value={formData.thankyouStyleMode}
                  onChange={(e) => setFormData({ ...formData, thankyouStyleMode: e.target.value })}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm sm:text-base"
                >
                  <option value="default">Default Style</option>
                  <option value="match_public">Match Public Review Page</option>
                  <option value="custom">Custom</option>
                </select>
              </div>

              {formData.thankyouStyleMode === "custom" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="thankyouHeading" className="text-sm">Heading Text</Label>
                    <Input
                      id="thankyouHeading"
                      value={formData.thankyouHeading}
                      onChange={(e) => setFormData({ ...formData, thankyouHeading: e.target.value })}
                      className="text-sm sm:text-base"
                      placeholder="Thank You!"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouMessage" className="text-sm">Message Text</Label>
                    <Textarea
                      id="thankyouMessage"
                      value={formData.thankyouMessage}
                      onChange={(e) => setFormData({ ...formData, thankyouMessage: e.target.value })}
                      rows={2}
                      className="text-sm sm:text-base"
                      placeholder="Your review has been submitted successfully"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouAdditionalText" className="text-sm">Additional Text</Label>
                    <Textarea
                      id="thankyouAdditionalText"
                      value={formData.thankyouAdditionalText}
                      onChange={(e) => setFormData({ ...formData, thankyouAdditionalText: e.target.value })}
                      rows={2}
                      className="text-sm sm:text-base"
                      placeholder="We appreciate your feedback..."
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouBackgroundColor" className="text-sm">Background Color</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="thankyouBackgroundColor"
                        type="color"
                        value={formData.thankyouBackgroundColor}
                        onChange={(e) => setFormData({ ...formData, thankyouBackgroundColor: e.target.value })}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.thankyouBackgroundColor}
                        onChange={(e) => setFormData({ ...formData, thankyouBackgroundColor: e.target.value })}
                        placeholder="#ffffff"
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouTextColor" className="text-sm">Text Color</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="thankyouTextColor"
                        type="color"
                        value={formData.thankyouTextColor}
                        onChange={(e) => setFormData({ ...formData, thankyouTextColor: e.target.value })}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.thankyouTextColor}
                        onChange={(e) => setFormData({ ...formData, thankyouTextColor: e.target.value })}
                        placeholder="#000000"
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouFontFamily" className="text-sm">Font Family</Label>
                    <select
                      id="thankyouFontFamily"
                      value={formData.thankyouFontFamily}
                      onChange={(e) => setFormData({ ...formData, thankyouFontFamily: e.target.value })}
                      className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm sm:text-base"
                    >
                      <option value="Inter">Inter (Default)</option>
                      <option value="Arial">Arial</option>
                      <option value="Georgia">Georgia</option>
                      <option value="Times New Roman">Times New Roman</option>
                      <option value="Courier New">Courier New</option>
                      <option value="Verdana">Verdana</option>
                      <option value="Helvetica">Helvetica</option>
                      <option value="Comic Sans MS">Comic Sans MS</option>
                      <option value="Trebuchet MS">Trebuchet MS</option>
                      <option value="Palatino">Palatino</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouIconColor" className="text-sm">Icon/Accent Color</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="thankyouIconColor"
                        type="color"
                        value={formData.thankyouIconColor}
                        onChange={(e) => setFormData({ ...formData, thankyouIconColor: e.target.value })}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.thankyouIconColor}
                        onChange={(e) => setFormData({ ...formData, thankyouIconColor: e.target.value })}
                        placeholder="#10b981"
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouHeadingColor" className="text-sm">Heading Color (Optional)</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="thankyouHeadingColor"
                        type="color"
                        value={formData.thankyouHeadingColor || formData.thankyouTextColor}
                        onChange={(e) => setFormData({ ...formData, thankyouHeadingColor: e.target.value })}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.thankyouHeadingColor}
                        onChange={(e) => setFormData({ ...formData, thankyouHeadingColor: e.target.value })}
                        placeholder="Uses text color if empty"
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouMessageColor" className="text-sm">Message Color (Optional)</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="thankyouMessageColor"
                        type="color"
                        value={formData.thankyouMessageColor || formData.thankyouTextColor}
                        onChange={(e) => setFormData({ ...formData, thankyouMessageColor: e.target.value })}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.thankyouMessageColor}
                        onChange={(e) => setFormData({ ...formData, thankyouMessageColor: e.target.value })}
                        placeholder="Uses text color if empty"
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouCardBackground" className="text-sm">Inner Card Background (Optional)</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="thankyouCardBackground"
                        type="color"
                        value={formData.thankyouCardBackground || formData.thankyouIconColor}
                        onChange={(e) => setFormData({ ...formData, thankyouCardBackground: e.target.value })}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.thankyouCardBackground}
                        onChange={(e) => setFormData({ ...formData, thankyouCardBackground: e.target.value })}
                        placeholder="Uses icon color if empty"
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="thankyouBorderColor" className="text-sm">Border Color (Optional)</Label>
                    <div className="flex gap-2 items-center">
                      <Input
                        id="thankyouBorderColor"
                        type="color"
                        value={formData.thankyouBorderColor || formData.thankyouTextColor}
                        onChange={(e) => setFormData({ ...formData, thankyouBorderColor: e.target.value })}
                        className="w-20 h-10 cursor-pointer"
                      />
                      <Input
                        type="text"
                        value={formData.thankyouBorderColor}
                        onChange={(e) => setFormData({ ...formData, thankyouBorderColor: e.target.value })}
                        placeholder="Uses text color if empty"
                        className="text-sm sm:text-base"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-2">
                <Button onClick={handleSubmit} className="flex-1 sm:flex-initial">
                  Save Styling
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setFormData({
                    ...formData,
                    thankyouStyleMode: "default",
                    thankyouBackgroundColor: "#ffffff",
                    thankyouTextColor: "#000000",
                    thankyouFontFamily: "Inter",
                    thankyouHeading: "Thank You!",
                    thankyouMessage: "Your review has been submitted successfully",
                    thankyouAdditionalText: "We appreciate your feedback and will use it to improve our services",
                    thankyouIconColor: "#10b981",
                    thankyouHeadingColor: "",
                    thankyouMessageColor: "",
                    thankyouCardBackground: "",
                    thankyouBorderColor: "",
                  })}
                  className="flex-1 sm:flex-initial"
                >
                  Reset to Default
                </Button>
              </div>
            </div>

            {/* Preview */}
            <div className="hidden lg:block">
              <Label className="text-sm mb-2 block">Live Preview</Label>
              <ThankYouPreview
                mode={formData.thankyouStyleMode}
                backgroundColor={formData.thankyouBackgroundColor}
                textColor={formData.thankyouTextColor}
                fontFamily={formData.thankyouFontFamily}
                heading={formData.thankyouHeading}
                message={formData.thankyouMessage}
                additionalText={formData.thankyouAdditionalText}
                iconColor={formData.thankyouIconColor}
                headingColor={formData.thankyouHeadingColor}
                messageColor={formData.thankyouMessageColor}
                cardBackground={formData.thankyouCardBackground}
                borderColor={formData.thankyouBorderColor}
                publicBackgroundColor={formData.backgroundColor}
                publicTextColor={formData.textColor}
                publicFontFamily={formData.fontFamily}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Email Change */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Email Address</CardTitle>
          <CardDescription className="text-sm">Change your account email</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm">New Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={user.email}
                className="text-sm sm:text-base"
              />
            </div>
            <Button 
              onClick={handleEmailChange} 
              disabled={updating}
              className="w-full sm:w-auto"
            >
              {updating ? "Updating..." : "Update Email"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Password Change */}
      <Card>
        <CardHeader className="p-4 sm:p-6">
          <CardTitle className="text-lg sm:text-xl">Password</CardTitle>
          <CardDescription className="text-sm">Change your account password</CardDescription>
        </CardHeader>
        <CardContent className="p-4 sm:p-6">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-sm">New Password</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                className="text-sm sm:text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-sm">Confirm Password</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                className="text-sm sm:text-base"
              />
            </div>
            <Button 
              onClick={handlePasswordChange} 
              disabled={updating}
              className="w-full sm:w-auto"
            >
              {updating ? "Updating..." : "Change Password"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileSettings;
