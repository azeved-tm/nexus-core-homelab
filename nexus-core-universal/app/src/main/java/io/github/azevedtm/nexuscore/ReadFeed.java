package io.github.azevedtm.nexuscore;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URI;
import java.net.URL;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;
import java.security.KeyStore;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.io.ByteArrayInputStream;
import javax.net.ssl.SSLContext;
import javax.net.ssl.SSLSocketFactory;
import javax.net.ssl.TrustManagerFactory;

/** One authenticated GET. Default hostname checks always apply, including with a private CA. */
final class ReadFeed {
    final URL endpoint;
    final String token;
    final byte[] ca;
    private final SSLSocketFactory tls;
    private final X509Certificate root;

    static X509Certificate parseCA(byte[] data) throws Exception {
        if(data.length==0||data.length>32768)throw new Invalid();
        String pem=new String(data,StandardCharsets.US_ASCII);
        if(pem.contains("PRIVATE KEY"))throw new Invalid();
        ByteArrayInputStream input=new ByteArrayInputStream(data);
        X509Certificate cert=(X509Certificate)CertificateFactory.getInstance("X.509").generateCertificate(input);
        while(input.available()>0)if(!Character.isWhitespace(input.read()))throw new Invalid();
        cert.checkValidity();
        boolean[] usage=cert.getKeyUsage();
        if(cert.getBasicConstraints()<0||usage!=null&&(usage.length<=5||!usage[5]))throw new Invalid();
        return cert;
    }
    private static SSLSocketFactory trust(X509Certificate certificate) throws Exception {
        KeyStore anchors=KeyStore.getInstance(KeyStore.getDefaultType());
        anchors.load(null,null);
        anchors.setCertificateEntry("reviewed-ca",certificate);
        TrustManagerFactory tm=TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
        tm.init(anchors);
        SSLContext ssl=SSLContext.getInstance("TLS");
        ssl.init(null,tm.getTrustManagers(),null);
        return ssl.getSocketFactory();
    }
    static final class Missing extends IOException {}
    static final class Denied extends IOException {}
    static final class Invalid extends IOException {}

    ReadFeed(String address, String value) throws Exception {
        this(address,value,null);
    }
    ReadFeed(String address,String value,byte[] anchor) throws Exception {
        URI u = new URI(address);
        if (!"https".equals(u.getScheme()) || u.getHost()==null || u.getUserInfo()!=null ||
            u.getRawQuery()!=null || u.getRawFragment()!=null || u.getPort()>65535 || u.getPort()==0 ||
            !u.getRawPath().matches("/?|/nexus-feed\\.json") ||
            !value.matches("[A-Za-z0-9._~+/-]{1,2048}={0,2}")) throw new IllegalArgumentException();
        endpoint = u.resolve("/nexus-feed.json").toURL();
        token = value;
        ca=anchor==null?null:anchor.clone();
        root=ca==null?null:parseCA(ca);
        tls=root==null?null:trust(root);
    }

    String read() throws IOException {
        HttpsURLConnection c=(HttpsURLConnection)endpoint.openConnection();
        try {
            if(tls!=null){
                try{root.checkValidity();}catch(Exception e){throw new javax.net.ssl.SSLException("CA");}
                c.setSSLSocketFactory(tls);
            }
            c.setRequestMethod("GET");
            c.setConnectTimeout(5000);
            c.setReadTimeout(6000);
            c.setUseCaches(false);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("Accept","application/json");
            c.setRequestProperty("Cache-Control","no-store");
            c.setRequestProperty("Authorization","Bearer "+token);
            int status=c.getResponseCode();
            if(status==401||status==403)throw new Denied();
            if(status==404)throw new Missing();
            if(status!=200)throw new IOException();
            String mime=c.getContentType();
            if(mime==null||!"application/json".equalsIgnoreCase(mime.split(";",2)[0].trim())
                || c.getContentLengthLong()>255*1024)throw new Invalid();
            return decode(c.getInputStream());
        }finally{c.disconnect();}
    }
    static String decode(InputStream stream) throws IOException {
        if(stream==null)throw new IOException();
        long start=System.nanoTime();
        try(InputStream in=stream;ByteArrayOutputStream out=new ByteArrayOutputStream()){
            byte[] buf=new byte[8192];
            int n;
            while((n=in.read(buf))!=-1) {
                if(out.size()+n>255*1024)throw new Invalid();
                if(System.nanoTime()-start>10000000000L)throw new IOException();
                out.write(buf,0,n);
            }
            return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(out.toByteArray())).toString();
        }
    }
}
