package com.imran.paydayledger;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/**
 * Lets the share menu (WhatsApp, email, Quick Share…) read the backup file the user chose to share.
 * Only files in cache/share are served, read-only, and only to apps the user shared with
 * (the provider is not exported; access is granted per share).
 */
public class BackupFileProvider extends ContentProvider {
    static final String AUTHORITY = "com.imran.paydayledger.files";

    static Uri uriFor(String name) { return Uri.parse("content://" + AUTHORITY + "/" + Uri.encode(name)); }

    private File fileFor(Uri uri) {
        String name = new File(uri.getLastPathSegment() == null ? "x" : uri.getLastPathSegment()).getName();
        return new File(new File(getContext().getCacheDir(), "share"), name);
    }

    @Override public boolean onCreate() { return true; }

    @Override public String getType(Uri uri) { return "application/json"; }

    @Override
    public Cursor query(Uri uri, String[] projection, String sel, String[] args, String sort) {
        File f = fileFor(uri);
        String[] cols = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cols);
        Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) {
            if (OpenableColumns.DISPLAY_NAME.equals(cols[i])) row[i] = f.getName();
            else if (OpenableColumns.SIZE.equals(cols[i])) row[i] = f.length();
        }
        c.addRow(row);
        return c;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        File f = fileFor(uri);
        if (!f.exists()) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override public Uri insert(Uri uri, ContentValues v) { return null; }
    @Override public int delete(Uri uri, String s, String[] a) { return 0; }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}
